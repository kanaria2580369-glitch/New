// CharCounterPanelObserver.cpp
// Implementation that lives on the panel widget boss. It pulls a fresh
// count from ICharCounterCountUtils whenever the panel is shown or whenever
// the text observer pings us, then writes the result into the panel's
// display widgets.

#include "VCPlugInHeaders.h"

#include "CObserver.h"
#include "CPMUnknown.h"
#include "ICharCounterCountUtils.h"
#include "IControlView.h"
#include "IDropDownListController.h"
#include "IPanelControlData.h"
#include "IPMUnknown.h"
#include "IStringData.h"
#include "ISubject.h"
#include "ITriStateControlData.h"
#include "IWidgetParent.h"
#include "K2SmartPtr.h"
#include "PMString.h"
#include "Utils.h"
#include "WidgetID.h"

#include "CharCounterID.h"

class CharCounterPanelObserver : public CObserver
{
public:
    CharCounterPanelObserver(IPMUnknown* boss);
    virtual ~CharCounterPanelObserver() {}

    void AutoAttach() override;
    void AutoDetach() override;

    void Update(const ClassID&    theChange,
                ISubject*         theSubject,
                const PMIID&      protocol,
                void*             changedBy) override;

private:
    void Refresh();
    void WriteResult(IPanelControlData*                          panel,
                     const ICharCounterCountUtils::Result&       result,
                     bool                                        includeWhitespace);
    ICharCounterCountUtils::CountScope CurrentScope(IPanelControlData* panel) const;
    bool IncludeWhitespace(IPanelControlData* panel) const;
};

CREATE_PMINTERFACE(CharCounterPanelObserver, kCharCounterPanelObserverImpl)

CharCounterPanelObserver::CharCounterPanelObserver(IPMUnknown* boss)
    : CObserver(boss)
{
}

void
CharCounterPanelObserver::AutoAttach()
{
    InterfacePtr<ISubject> subject(this, UseDefaultIID());
    if (subject == nil)
    {
        return;
    }
    if (!subject->IsAttached(this, IID_IPANELCONTROLDATA))
    {
        subject->AttachObserver(this, IID_IPANELCONTROLDATA);
    }
    if (!subject->IsAttached(this, IID_ITRISTATECONTROLDATA))
    {
        subject->AttachObserver(this, IID_ITRISTATECONTROLDATA);
    }
    if (!subject->IsAttached(this, IID_IDROPDOWNLISTCONTROLLER))
    {
        subject->AttachObserver(this, IID_IDROPDOWNLISTCONTROLLER);
    }

    Refresh();
}

void
CharCounterPanelObserver::AutoDetach()
{
    InterfacePtr<ISubject> subject(this, UseDefaultIID());
    if (subject == nil)
    {
        return;
    }
    if (subject->IsAttached(this, IID_IPANELCONTROLDATA))
        subject->DetachObserver(this, IID_IPANELCONTROLDATA);
    if (subject->IsAttached(this, IID_ITRISTATECONTROLDATA))
        subject->DetachObserver(this, IID_ITRISTATECONTROLDATA);
    if (subject->IsAttached(this, IID_IDROPDOWNLISTCONTROLLER))
        subject->DetachObserver(this, IID_IDROPDOWNLISTCONTROLLER);
}

void
CharCounterPanelObserver::Update(const ClassID&    theChange,
                                  ISubject*         /*subject*/,
                                  const PMIID&      protocol,
                                  void*             /*changedBy*/)
{
    if (theChange == kCharCounterRefreshMsg)
    {
        Refresh();
        return;
    }

    if (protocol == IID_ITRISTATECONTROLDATA ||
        protocol == IID_IDROPDOWNLISTCONTROLLER)
    {
        Refresh();
    }
}

ICharCounterCountUtils::CountScope
CharCounterPanelObserver::CurrentScope(IPanelControlData* panel) const
{
    if (panel == nil)
    {
        return ICharCounterCountUtils::kScopeStorySelection;
    }
    IControlView* scopeView =
        panel->FindWidget(kCharCounterScopeMenuWidgetID);
    InterfacePtr<IDropDownListController> ctrl(scopeView, UseDefaultIID());
    if (ctrl == nil)
    {
        return ICharCounterCountUtils::kScopeStorySelection;
    }
    const int32 sel = ctrl->GetSelected();
    switch (sel)
    {
    case kCharCounterScopeStory:    return ICharCounterCountUtils::kScopeStory;
    case kCharCounterScopeDocument: return ICharCounterCountUtils::kScopeDocument;
    case kCharCounterScopeStorySelected:
    default:
        return ICharCounterCountUtils::kScopeStorySelection;
    }
}

bool
CharCounterPanelObserver::IncludeWhitespace(IPanelControlData* panel) const
{
    if (panel == nil)
    {
        return true;
    }
    IControlView* checkView =
        panel->FindWidget(kCharCounterIncludeWSWidgetID);
    InterfacePtr<ITriStateControlData> tri(checkView, UseDefaultIID());
    if (tri == nil)
    {
        return true;
    }
    return tri->IsSelected();
}

void
CharCounterPanelObserver::Refresh()
{
    InterfacePtr<IPanelControlData> panel(this, UseDefaultIID());
    if (panel == nil)
    {
        return;
    }

    InterfacePtr<ICharCounterCountUtils> utils(
        Utils<ICharCounterCountUtils>());
    if (utils == nil)
    {
        return;
    }

    const ICharCounterCountUtils::Result r =
        utils->CountForFrontDocument(CurrentScope(panel));

    WriteResult(panel, r, IncludeWhitespace(panel));
}

void
CharCounterPanelObserver::WriteResult(
    IPanelControlData*                          panel,
    const ICharCounterCountUtils::Result&       r,
    bool                                        includeWS)
{
    auto SetText = [&](WidgetID widgetID, const PMString& text)
    {
        IControlView* view = panel->FindWidget(widgetID);
        InterfacePtr<ITextControlData> tcd(view, UseDefaultIID());
        if (tcd != nil)
        {
            tcd->SetString(text, kFalse, kFalse);
        }
    };

    PMString chars;
    chars.AppendNumber(includeWS ? r.chars : r.charsNoWhitespace);
    PMString words;
    words.AppendNumber(r.words);

    SetText(kCharCounterCountValueWidgetID, chars);
    SetText(kCharCounterWordsValueWidgetID, words);
}
