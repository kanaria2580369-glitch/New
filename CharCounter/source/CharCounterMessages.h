// CharCounterMessages.h
// Custom subject-change message IDs broadcast inside the plug-in.

#ifndef __CharCounterMessages_h__
#define __CharCounterMessages_h__

#include "CharCounterID.h"

// Sent by CharCounterTextObserver to the panel widget. Picked up by
// CharCounterPanelObserver, which then re-runs the count.
DECLARE_PMID(kClassIDSpace, kCharCounterRefreshMsg, kCharCounterPrefix + 64)

#endif // __CharCounterMessages_h__
