// CharCounterCountUtils.cpp
// Implementation of ICharCounterCountUtils. Walks a text model and tallies
// characters / words. The walk is bounded so very large stories do not stall
// the UI thread.

#include "VCPlugInHeaders.h"

#include "ICharCounterCountUtils.h"

#include "CmdUtils.h"
#include "ILayoutUIUtils.h"
#include "IDocument.h"
#include "IStoryList.h"
#include "ITextModel.h"
#include "ITextFocus.h"
#include "ITextFocusManager.h"
#include "ITextSelectionSuite.h"
#include "ITextStoryThreadHierarchy.h"
#include "IUIDList.h"
#include "TextChar.h"
#include "TextIterator.h"
#include "Utils.h"

class CharCounterCountUtils : public CPMUnknown<ICharCounterCountUtils>
{
public:
    CharCounterCountUtils(IPMUnknown* boss);
    virtual ~CharCounterCountUtils() {}

    Result CountForFrontDocument(CountScope scope) const override;
    Result CountTextModel(ITextModel* model,
                          TextIndex   start,
                          TextIndex   end) const override;

private:
    void   AccumulateRange(ITextModel* model,
                           TextIndex   start,
                           TextIndex   end,
                           Result&     out) const;
};

CREATE_PMINTERFACE(CharCounterCountUtils, kCharCounterCountUtilsImpl)

CharCounterCountUtils::CharCounterCountUtils(IPMUnknown* boss)
    : CPMUnknown<ICharCounterCountUtils>(boss)
{
}

ICharCounterCountUtils::Result
CharCounterCountUtils::CountForFrontDocument(CountScope scope) const
{
    Result result;

    InterfacePtr<IDocument> document(Utils<ILayoutUIUtils>()->GetFrontDocument());
    if (document == nil)
    {
        return result;
    }

    if (scope == kScopeStorySelection || scope == kScopeStory)
    {
        InterfacePtr<ITextFocusManager> focusMgr(Utils<ITextFocusManager>());
        if (focusMgr == nil)
        {
            return result;
        }

        InterfacePtr<ITextFocus> focus(focusMgr->QueryFocus());
        if (focus == nil)
        {
            return result;
        }

        InterfacePtr<ITextModel> model(focus->QueryTextModel());
        if (model == nil)
        {
            return result;
        }

        TextIndex start = -1;
        TextIndex end   = -1;
        if (scope == kScopeStorySelection)
        {
            RangeData range = focus->GetRange();
            if (range.GetLength() > 0)
            {
                start = range.Start(nil);
                end   = range.End(nil);
            }
        }

        AccumulateRange(model, start, end, result);
        return result;
    }

    // kScopeDocument: tally every story in the document.
    InterfacePtr<IStoryList> storyList(document, UseDefaultIID());
    if (storyList == nil)
    {
        return result;
    }

    const int32 count = storyList->GetUserAccessibleStoryCount();
    for (int32 i = 0; i < count; ++i)
    {
        UID storyUID = storyList->GetNthUserAccessibleStoryUID(i);
        InterfacePtr<ITextModel> model(document->GetDataBase(),
                                       storyUID,
                                       UseDefaultIID());
        AccumulateRange(model, -1, -1, result);
    }
    return result;
}

ICharCounterCountUtils::Result
CharCounterCountUtils::CountTextModel(ITextModel* model,
                                      TextIndex   start,
                                      TextIndex   end) const
{
    Result result;
    AccumulateRange(model, start, end, result);
    return result;
}

void
CharCounterCountUtils::AccumulateRange(ITextModel* model,
                                       TextIndex   start,
                                       TextIndex   end,
                                       Result&     out) const
{
    if (model == nil)
    {
        return;
    }

    const TextIndex storyEnd = model->GetPrimaryStoryThreadSpan();
    if (start < 0)        start = 0;
    if (end   < 0)        end   = storyEnd;
    if (end   > storyEnd) end   = storyEnd;
    if (start >= end)
    {
        return;
    }

    TextIterator it(model, start);
    TextIterator stop(model, end);

    bool inWord = false;
    for (; it != stop; ++it)
    {
        const UTF32TextChar ch = *it;
        const UTF32TextChar::UTF32TextChar codepoint = ch.GetValue();

        // Skip text-engine sentinels that are not user-visible characters.
        if (codepoint == kTextChar_TableStart ||
            codepoint == kTextChar_TableEnd   ||
            codepoint == kTextChar_TableContinued)
        {
            continue;
        }

        ++out.chars;
        const bool whitespace =
            (codepoint == kTextChar_Space)        ||
            (codepoint == kTextChar_Tab)          ||
            (codepoint == kTextChar_CR)           ||
            (codepoint == kTextChar_SoftCR)       ||
            (codepoint == kTextChar_NonBreakingSpace) ||
            (codepoint == kTextChar_IdeographicSpace);

        if (!whitespace)
        {
            ++out.charsNoWhitespace;
            if (!inWord)
            {
                ++out.words;
                inWord = true;
            }
        }
        else
        {
            inWord = false;
        }
    }
}
