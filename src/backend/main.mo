import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  include MixinStorage();

  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type MediaType = {
    #photo;
    #video;
  };

  type MediaItem = {
    id : Nat;
    title : Text;
    mediaType : MediaType;
    blob : Storage.ExternalBlob;
    uploadDate : Int;
  };

  public type MediaInput = {
    title : Text;
    mediaType : MediaType;
    blob : Storage.ExternalBlob;
  };

  public type UserProfile = {
    name : Text;
  };

  let media = Map.empty<Nat, MediaItem>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextMediaId : Nat = 0;

  func getNextMediaId() : Nat {
    let id = nextMediaId;
    nextMediaId += 1;
    id;
  };

  // Admin credentials for legacy login support
  var adminUsername : Text = "ROUNAK1";
  var adminPassword : Text = "KRITIK1";
  var sessionCounter : Nat = 0;
  let activeSessions = Map.empty<Text, Principal>();

  // Legacy admin login - authenticates and creates session
  // Does NOT check isAdmin before credential verification
  // Any anonymous caller can attempt login
  public shared ({ caller }) func adminLogin(username : Text, password : Text) : async ?Text {
    // Check credentials first - no authorization check before this
    if (username == adminUsername and password == adminPassword) {
      let token = Time.now().toText() # "-" # sessionCounter.toText();
      sessionCounter += 1;
      activeSessions.add(token, caller);
      ?token;
    } else {
      null;
    };
  };

  // Check if session is valid for the caller
  public shared ({ caller }) func isValidSession(token : Text) : async Bool {
    switch (activeSessions.get(token)) {
      case (null) { false };
      case (?sessionOwner) {
        sessionOwner == caller;
      };
    };
  };

  // Logout - remove session token
  public shared ({ caller }) func adminLogout(token : Text) : async () {
    switch (activeSessions.get(token)) {
      case (null) {
        Runtime.trap("Session not found");
      };
      case (?sessionOwner) {
        if (sessionOwner != caller) {
          Runtime.trap("Unauthorized: Cannot logout another user's session");
        };
        activeSessions.remove(token);
      };
    };
  };

  // Upload media - requires admin permission
  public shared ({ caller }) func uploadMedia(input : MediaInput, sessionToken : Text) : async Nat {
    // Verify session belongs to caller
    switch (activeSessions.get(sessionToken)) {
      case (null) {
        Runtime.trap("Unauthorized: Invalid session");
      };
      case (?sessionOwner) {
        if (sessionOwner != caller) {
          Runtime.trap("Unauthorized: Session token does not belong to caller");
        };
      };
    };

    let id = getNextMediaId();
    let mediaItem : MediaItem = {
      id;
      title = input.title;
      mediaType = input.mediaType;
      blob = input.blob;
      uploadDate = Time.now();
    };
    media.add(id, mediaItem);
    id;
  };

  // Delete media - requires admin permission
  public shared ({ caller }) func deleteMedia(id : Nat, sessionToken : Text) : async () {
    // Verify session belongs to caller
    switch (activeSessions.get(sessionToken)) {
      case (null) {
        Runtime.trap("Unauthorized: Invalid session");
      };
      case (?sessionOwner) {
        if (sessionOwner != caller) {
          Runtime.trap("Unauthorized: Session token does not belong to caller");
        };
      };
    };

    switch (media.get(id)) {
      case (null) { Runtime.trap("Media item not found") };
      case (_) {
        media.remove(id);
      };
    };
  };

  // Set admin credentials - requires admin permission
  public shared ({ caller }) func setAdminCredentials(token : Text, newUsername : Text, newPassword : Text) : async Bool {
    // Verify session belongs to caller
    switch (activeSessions.get(token)) {
      case (null) {
        return false;
      };
      case (?sessionOwner) {
        if (sessionOwner != caller) {
          Runtime.trap("Unauthorized: Session token does not belong to caller");
        };
      };
    };

    adminUsername := newUsername;
    adminPassword := newPassword;
    true;
  };

  // Public query - no authorization needed
  public query ({ caller }) func listMedia() : async [MediaItem] {
    media.values().toArray();
  };

  // Public query - no authorization needed
  public query ({ caller }) func getMedia(id : Nat) : async ?MediaItem {
    media.get(id);
  };

  // User profile management - required by instructions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Visitor tracking - new features
  let visitLog = Map.empty<Nat, Int>();
  var nextVisitId : Nat = 0;

  // Public function to record a visit timestamp
  public shared ({ caller }) func recordVisit() : async () {
    let timestamp = Time.now();
    visitLog.add(nextVisitId, timestamp);
    nextVisitId += 1;
  };

  public type VisitorStats = {
    today : Nat;
    thisWeek : Nat;
    totalVisits : Nat;
  };

  // Function to calculate visitor stats - with session check
  public shared ({ caller }) func getVisitorStats(sessionToken : Text) : async VisitorStats {
    switch (activeSessions.get(sessionToken)) {
      case (null) {
        Runtime.trap("Unauthorized: Invalid session");
      };
      case (?sessionOwner) {
        if (sessionOwner != caller) {
          Runtime.trap("Unauthorized: Session token does not belong to caller");
        };
      };
    };

    let now = Time.now();
    let dayNanos : Int = 24 * 60 * 60 * 1_000_000_000;
    let weekNanos : Int = 7 * dayNanos;

    var today = 0;
    var thisWeek = 0;

    for ((_, timestamp) in visitLog.entries()) {
      let diff = now - timestamp;

      if (diff < dayNanos) {
        today += 1;
        thisWeek += 1;
      } else if (diff < weekNanos) {
        thisWeek += 1;
      };
    };

    {
      today;
      thisWeek;
      totalVisits = visitLog.size();
    };
  };

  // Legacy function - keeps old behavior but now returns success for admin login
  public shared ({ caller }) func adminLoginSuccess(_token : Text) : async Bool {
    true; // Always returns true (for legacy compatibility)
  };
};
