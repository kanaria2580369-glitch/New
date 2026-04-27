// CharCounterTextObserver.cpp
// Observer attached to the active text model. The observer is automatically
// hooked up by the document responder whenever a document becomes active and
// is detached when the document closes. Each text-change message coalesces
// into a single deferred panel refresh so we do not redraw on every keystroke.

#include "VCPlugInHeaders.h"

#include "CObserver.h"
#include "CmdUtils.h"
#include "ICommand.h"
#include "IDocument.h"
#include "IIdleTask.h"
#include "IIdleTaskMgr.h"
#include "ILayoutUIUtils.h"
#include "IPanelMgr.h"
#include "ISelectionManager.h"
#include "IStoryList.h"
#include "ISubject.h"
#include "ITextFocusManager.h"
#include "ITextModel.h"
#include "ITextSelectionSuite.h"
#include "IWidgetParent.h"
#include "TextID.h"

#include "CharCounterID.h"
#include "ICharCounterCountUtils.h"

namespace
{
    const PMReal kRefreshDelaySeconds = PMReal(0.05);  // 50 ms debounce
}

class CharCounterTextObserver : public CObserver
{
public:
    CharCounterTextObserver(IPMUnknown* boss);
    virtual ~CharCounterTextObserver();

    void AutoAttach() override;
    void AutoDetach() override;

    void Update(const ClassID&    theChange,
                ISubject*         theSubject,
                const PMIID&      protocol,
                void*             changedBy) override;

private:
    void AttachToFrontDocument();
    void DetachFromCurrentTargets();
    void RequestRefresh();
    void RefreshPanel();

    UIDRef    fAttachedDocument;
    bool      fAttachedToSelection;
    bool      fRefreshPending;
};

CREATE_PMINTERFACE(CharCounterTextObserver, kCharCounterTextObserverImpl)

CharCounterTextObserver::CharCounterTextObserver(IPMUnknown* boss)
    : CObserver(boss)
    , fAttachedDocument(UIDRef::gNull)
    , fAttachedToSelection(false)
    , fRefreshPending(false)
{
}

CharCounterTextObserver::~CharCounterTextObserver()
{
    DetachFromCurrentTargets();
}

void
CharCounterTextObserver::AutoAttach()
{
    AttachToFrontDocument();
}

void
CharCounterTextObserver::AutoDetach()
{
    DetachFromCurrentTargets();
}

void
CharCounterTextObserver::AttachToFrontDocument()
{
    DetachFromCurrentTargets();

    InterfacePtr<IDocument> doc(Utils<ILayoutUIUtils>()->GetFrontDocument());
    if (doc == nil)
    {
        return;
    }

    fAttachedDocument = ::GetUIDRef(doc);

    InterfacePtr<IStoryList> storyList(doc, UseDefaultIID());
    if (storyList != nil)
    {
        const int32 count = storyList->GetUserAccessibleStoryCount();
        for (int32 i = 0; i < count; ++i)
        {
            const UID storyUID = storyList->GetNthUserAccessibleStoryUID(i);
            InterfacePtr<ITextModel> model(doc->GetDataBase(),
                                           storyUID,
                                           UseDefaultIID());
            InterfacePtr<ISubject> subject(model, UseDefaultIID());
            if (subject != nil && !subject->IsAttached(this, IID_ITEXTMODEL))
            {
                subject->AttachObserver(this, IID_ITEXTMODEL);
            }
        }
    }

    // Selection updates so we can re-count the current "story selection" scope.
    InterfacePtr<ISelectionManager> selMgr(
        Utils<ISelectionUtils>()->QueryActiveSelection());
    if (selMgr != nil)
    {
        InterfacePtr<ISubject> subject(selMgr, UseDefaultIID());
        if (subject != nil && !subject->IsAttached(this, IID_ISELECTIONMANAGER))
        {
            subject->AttachObserver(this, IID_ISELECTIONMANAGER);
            fAttachedToSelection = true;
        }
    }

    RequestRefresh();
}

void
CharCounterTextObserver::DetachFromCurrentTargets()
{
    if (fAttachedDocument != UIDRef::gNull)
    {
        InterfacePtr<IDocument> doc(fAttachedDocument, UseDefaultIID());
        if (doc != nil)
        {
            InterfacePtr<IStoryList> storyList(doc, UseDefaultIID());
            if (storyList != nil)
            {
                const int32 count = storyList->GetUserAccessibleStoryCount();
                for (int32 i = 0; i < count; ++i)
                {
                    const UID storyUID =
                        storyList->GetNthUserAccessibleStoryUID(i);
                    InterfacePtr<ITextModel> model(doc->GetDataBase(),
                                                   storyUID,
                                                   UseDefaultIID());
                    InterfacePtr<ISubject> subject(model, UseDefaultIID());
                    if (subject != nil &&
                        subject->IsAttached(this, IID_ITEXTMODEL))
                    {
                        subject->DetachObserver(this, IID_ITEXTMODEL);
                    }
                }
            }
        }
        fAttachedDocument = UIDRef::gNull;
    }

    if (fAttachedToSelection)
    {
        InterfacePtr<ISelectionManager> selMgr(
            Utils<ISelectionUtils>()->QueryActiveSelection());
        if (selMgr != nil)
        {
            InterfacePtr<ISubject> subject(selMgr, UseDefaultIID());
            if (subject != nil &&
                subject->IsAttached(this, IID_ISELECTIONMANAGER))
            {
                subject->DetachObserver(this, IID_ISELECTIONMANAGER);
            }
        }
        fAttachedToSelection = false;
    }
}

void
CharCounterTextObserver::Update(const ClassID&    theChange,
                                ISubject*         /*subject*/,
                                const PMIID&      protocol,
                                void*             /*changedBy*/)
{
    if (protocol == IID_ITEXTMODEL)
    {
        // We only care about edits that change the text content. Filter the
        // noisy attribute-change traffic so we don't re-tally on style changes.
        if (theChange == kReplaceTextCmdBoss      ||
            theChange == kInsertTextCmdBoss       ||
            theChange == kDeleteTextCmdBoss       ||
            theChange == kSplitStoryThreadCmdBoss ||
            theChange == kPasteTextCmdBoss)
        {
            RequestRefresh();
        }
    }
    else if (protocol == IID_ISELECTIONMANAGER)
    {
        RequestRefresh();
    }
}

void
CharCounterTextObserver::RequestRefresh()
{
    if (fRefreshPending)
    {
        return;
    }
    fRefreshPending = true;

    // Defer to the next idle so a long undo-able operation that fires many
    // text-change notifications results in exactly one panel refresh.
    Utils<IIdleTaskMgr>()->RegisterIdleTask(
        IDFactory::CreateIdleTask([this]() { this->RefreshPanel(); },
                                  kRefreshDelaySeconds));
}

void
CharCounterTextObserver::RefreshPanel()
{
    fRefreshPending = false;

    InterfacePtr<IPanelMgr> panelMgr(
        gSession->QueryPanelManager());
    if (panelMgr == nil)
    {
        return;
    }

    IControlView* panelView = panelMgr->GetVisiblePanel(kCharCounterPanelWidgetID);
    if (panelView == nil)
    {
        return;  // panel is closed; nothing to update
    }

    InterfacePtr<ISubject> subject(panelView, UseDefaultIID());
    if (subject != nil)
    {
        // The panel observer (CharCounterPanelObserver) listens for this and
        // pulls a fresh count from ICharCounterCountUtils.
        subject->Change(kCharCounterRefreshMsg, IID_IPANELCONTROLDATA, this);
    }
}
