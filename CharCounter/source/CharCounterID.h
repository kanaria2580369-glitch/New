// CharCounterID.h
// IDs for the CharCounter plug-in.
//
// All plug-in / class / interface / implementation / widget / message / action
// IDs are defined here. The numeric prefix (kCharCounterPrefix) must be unique
// among installed InDesign plug-ins. The block 0x67400 is a developer-private
// range; replace it with your own assigned prefix before shipping.

#ifndef __CharCounterID_h__
#define __CharCounterID_h__

#include "SDKDef.h"

// PluginID
#define kCharCounterPrefix          RezLong(0x67400)
#define kCharCounterStringPrefix    SDK_DEF_STRINGIZE(0x67400)

#define kCharCounterPluginName      "CharCounter"
#define kCharCounterPluginVersion   "1.0.0"
#define kCharCounterAuthor          "CharCounter Authors"

DECLARE_PMID(kPlugInIDSpace,        kCharCounterPluginID,                kCharCounterPrefix + 1)

// ClassIDs (boss classes)
DECLARE_PMID(kClassIDSpace,         kCharCounterPanelWidgetBoss,         kCharCounterPrefix + 1)
DECLARE_PMID(kClassIDSpace,         kCharCounterActionComponentBoss,     kCharCounterPrefix + 2)
DECLARE_PMID(kClassIDSpace,         kCharCounterDocResponderBoss,        kCharCounterPrefix + 3)
DECLARE_PMID(kClassIDSpace,         kCharCounterTextObserverBoss,        kCharCounterPrefix + 4)

// InterfaceIDs
DECLARE_PMID(kInterfaceIDSpace,     IID_ICHARCOUNTER_COUNT_UTILS,        kCharCounterPrefix + 1)

// ImplementationIDs
DECLARE_PMID(kImplementationIDSpace,kCharCounterPanelObserverImpl,       kCharCounterPrefix + 1)
DECLARE_PMID(kImplementationIDSpace,kCharCounterActionComponentImpl,     kCharCounterPrefix + 2)
DECLARE_PMID(kImplementationIDSpace,kCharCounterDocResponderImpl,        kCharCounterPrefix + 3)
DECLARE_PMID(kImplementationIDSpace,kCharCounterDocResponderRegisterImpl,kCharCounterPrefix + 4)
DECLARE_PMID(kImplementationIDSpace,kCharCounterTextObserverImpl,        kCharCounterPrefix + 5)
DECLARE_PMID(kImplementationIDSpace,kCharCounterCountUtilsImpl,          kCharCounterPrefix + 6)

// ActionIDs
DECLARE_PMID(kActionIDSpace,        kCharCounterShowPanelActionID,       kCharCounterPrefix + 1)
DECLARE_PMID(kActionIDSpace,        kCharCounterAboutActionID,           kCharCounterPrefix + 2)
DECLARE_PMID(kActionIDSpace,        kCharCounterSeparator1ActionID,      kCharCounterPrefix + 3)

// WidgetIDs
DECLARE_PMID(kWidgetIDSpace,        kCharCounterPanelWidgetID,           kCharCounterPrefix + 1)
DECLARE_PMID(kWidgetIDSpace,        kCharCounterCountLabelWidgetID,      kCharCounterPrefix + 2)
DECLARE_PMID(kWidgetIDSpace,        kCharCounterCountValueWidgetID,      kCharCounterPrefix + 3)
DECLARE_PMID(kWidgetIDSpace,        kCharCounterWordsLabelWidgetID,      kCharCounterPrefix + 4)
DECLARE_PMID(kWidgetIDSpace,        kCharCounterWordsValueWidgetID,      kCharCounterPrefix + 5)
DECLARE_PMID(kWidgetIDSpace,        kCharCounterScopeMenuWidgetID,       kCharCounterPrefix + 6)
DECLARE_PMID(kWidgetIDSpace,        kCharCounterIncludeWSWidgetID,       kCharCounterPrefix + 7)

// LocaleIndices for the panel widget
#define kCharCounterScopeStorySelected  0
#define kCharCounterScopeStory          1
#define kCharCounterScopeDocument       2

// PaletteRsrcIDs
#define kCharCounterPanelRsrcID         1000
#define kCharCounterAboutDialogRsrcID   1001

// "About this plug-in" submenu category
#define kCharCounterAboutMenuKey        kCharCounterStringPrefix "kCharCounterAboutMenuKey"
// Window menu category for showing the panel
#define kCharCounterCompanyKey          kCharCounterStringPrefix "kCharCounterCompanyKey"
#define kCharCounterCompanyValue        kCharCounterAuthor

// Strings keys
#define kCharCounterPanelTitleKey       kCharCounterStringPrefix "kCharCounterPanelTitleKey"
#define kCharCounterShowPanelKey        kCharCounterStringPrefix "kCharCounterShowPanelKey"
#define kCharCounterAboutMenuItemKey    kCharCounterStringPrefix "kCharCounterAboutMenuItemKey"
#define kCharCounterCharsLabelKey       kCharCounterStringPrefix "kCharCounterCharsLabelKey"
#define kCharCounterWordsLabelKey       kCharCounterStringPrefix "kCharCounterWordsLabelKey"
#define kCharCounterScopeStorySelKey    kCharCounterStringPrefix "kCharCounterScopeStorySelKey"
#define kCharCounterScopeStoryKey       kCharCounterStringPrefix "kCharCounterScopeStoryKey"
#define kCharCounterScopeDocumentKey    kCharCounterStringPrefix "kCharCounterScopeDocumentKey"
#define kCharCounterIncludeWSKey        kCharCounterStringPrefix "kCharCounterIncludeWSKey"
#define kCharCounterTargetMenuPath      kCharCounterStringPrefix "kCharCounterTargetMenuPath"

#endif // __CharCounterID_h__
