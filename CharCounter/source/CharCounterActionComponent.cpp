// CharCounterActionComponent.cpp
// Implements the menu actions (Window > CharCounter, Help > About CharCounter).

#include "VCPlugInHeaders.h"

#include "CActionComponent.h"
#include "CAlert.h"
#include "IActionStateList.h"
#include "IPalettePanelUtils.h"
#include "IPanelMgr.h"
#include "K2SmartPtr.h"
#include "PanelID.h"
#include "Utils.h"

#include "CharCounterID.h"

class CharCounterActionComponent : public CActionComponent
{
public:
    CharCounterActionComponent(IPMUnknown* boss);
    virtual ~CharCounterActionComponent() {}

    void DoAction(IActiveContext* myContext,
                  ActionID        actionID,
                  GSysPoint       mousePoint,
                  IPMUnknown*     widget) override;
};

CREATE_PMINTERFACE(CharCounterActionComponent, kCharCounterActionComponentImpl)

CharCounterActionComponent::CharCounterActionComponent(IPMUnknown* boss)
    : CActionComponent(boss)
{
}

void
CharCounterActionComponent::DoAction(IActiveContext* /*context*/,
                                      ActionID        actionID,
                                      GSysPoint       /*mouse*/,
                                      IPMUnknown*     /*widget*/)
{
    if (actionID == kCharCounterShowPanelActionID)
    {
        Utils<IPalettePanelUtils>()->ShowHidePanelByID(kCharCounterPanelWidgetID);
    }
    else if (actionID == kCharCounterAboutActionID)
    {
        CAlert::ModalAlert(
            kCharCounterPluginName " " kCharCounterPluginVersion "\n"
            "Real-time character / word counter.\n"
            kCharCounterCopyright,
            kOKString, kNullString, kNullString,
            1, CAlert::eInformationIcon);
    }
}
