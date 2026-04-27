// ICharCounterCountUtils.h
// Utility interface for counting characters/words on text models.

#ifndef __ICharCounterCountUtils_h__
#define __ICharCounterCountUtils_h__

#include "IPMUnknown.h"
#include "CharCounterID.h"

class ITextModel;
class IDocument;

class ICharCounterCountUtils : public IPMUnknown
{
public:
    enum { kDefaultIID = IID_ICHARCOUNTER_COUNT_UTILS };

    enum CountScope
    {
        kScopeStorySelection = kCharCounterScopeStorySelected,
        kScopeStory          = kCharCounterScopeStory,
        kScopeDocument       = kCharCounterScopeDocument
    };

    struct Result
    {
        int32 chars;
        int32 charsNoWhitespace;
        int32 words;

        Result() : chars(0), charsNoWhitespace(0), words(0) {}
    };

    // Counts on the front-most document using the requested scope.
    virtual Result CountForFrontDocument(CountScope scope) const = 0;

    // Counts a single text model in the given [start, end) range. Pass
    // start = -1 to mean "the entire model".
    virtual Result CountTextModel(ITextModel* model,
                                  TextIndex   start,
                                  TextIndex   end) const = 0;
};

#endif // __ICharCounterCountUtils_h__
