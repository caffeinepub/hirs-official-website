module {
  public type OldActor = {
    nextMediaId : Nat;
    sessionCounter : Nat;
    adminUsername : Text;
    adminPassword : Text;
  };

  public type NewActor = {
    nextMediaId : Nat;
    sessionCounter : Nat;
    nextVisitId : Nat;
    adminUsername : Text;
    adminPassword : Text;
  };

  public func run(old : OldActor) : NewActor {
    {
      old with
      nextVisitId = 0;
    };
  };
};
