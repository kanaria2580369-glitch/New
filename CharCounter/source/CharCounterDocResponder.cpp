// CharCounterDocResponder.cpp
// Document responder that re-attaches the text observer whenever a document
// becomes active and detaches it when one closes. Without this, the observer
// would only ever see edits in the document that was open at startup.

#include "VCPlugInHeaders.h"

#include "CResponder.h"
#include "CResponderRegister.h"
#include "DocumentID.h"
#include "IApplication.h"
#include "ICreateBoss.h"
#include "IDocument.h"
#include "IPMUnknown.h"
#include "IPMStream.h"
#include "IResponderRegister.h"
#include "ISignalMgr.h"
#include "ISession.h"
#include "ISubject.h"
#include "Utils.h"

#include "CharCounterID.h"

class CharCounterDocResponder : public CResponder
{
public:
    CharCounterDocResponder(IPMUnknown* boss);
    virtual ~CharCounterDocResponder() {}

    void Respond(ISignalMgr* signalMgr) override;
};

CREATE_PMINTERFACE(CharCounterDocResponder, kCharCounterDocResponderImpl)

CharCounterDocResponder::CharCounterDocResponder(IPMUnknown* boss)
    : CResponder(boss)
{
}

void
CharCounterDocResponder::Respond(ISignalMgr* /*signalMgr*/)
{
    // Each notification creates a fresh observer instance on the singleton
    // text-observer boss, which (re)attaches itself to the active document
    // in AutoAttach().
    InterfacePtr<IPMUnknown> boss(::CreateObject(kCharCounterTextObserverBoss,
                                                 IID_IUNKNOWN));
}

// Responder registration -----------------------------------------------------

class CharCounterDocResponderRegister : public CResponderRegister
{
public:
    CharCounterDocResponderRegister(IPMUnknown* boss);
    virtual ~CharCounterDocResponderRegister() {}

    void Register(IResponderRegister* registerer) override;
};

CREATE_PMINTERFACE(CharCounterDocResponderRegister,
                   kCharCounterDocResponderRegisterImpl)

CharCounterDocResponderRegister::CharCounterDocResponderRegister(IPMUnknown* boss)
    : CResponderRegister(boss)
{
}

void
CharCounterDocResponderRegister::Register(IResponderRegister* registerer)
{
    if (registerer == nil)
    {
        return;
    }
    registerer->RegisterResponder(kCharCounterDocResponderBoss,
                                  IID_IRESPONDER,
                                  kAfterOpenDocSignalResponderService);
    registerer->RegisterResponder(kCharCounterDocResponderBoss,
                                  IID_IRESPONDER,
                                  kAfterNewDocSignalResponderService);
    registerer->RegisterResponder(kCharCounterDocResponderBoss,
                                  IID_IRESPONDER,
                                  kDocBecomeActiveSignalResponderService);
}
