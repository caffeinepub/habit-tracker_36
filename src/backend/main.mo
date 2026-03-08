import Map "mo:core/Map";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Initialize the access control state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  public type Habit = {
    id : Nat;
    name : Text;
    icon : Text;
    createdAt : Int;
  };

  public type HabitWithCompletions = {
    habit : Habit;
    completions : [Text];
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let habits = Map.empty<Principal, Map.Map<Nat, Habit>>();
  let habitCompletions = Map.empty<Principal, Map.Map<Nat, List.List<Text>>>();
  let habitIdCounters = Map.empty<Principal, Nat>();

  // User profile management functions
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

  // Habit management functions
  public shared ({ caller }) func createHabit(name : Text, icon : Text) : async Habit {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create habits");
    };

    let userHabits = switch (habits.get(caller)) {
      case (null) { Map.empty<Nat, Habit>() };
      case (?existing) { existing };
    };

    let userCompletions = switch (habitCompletions.get(caller)) {
      case (null) { Map.empty<Nat, List.List<Text>>() };
      case (?existing) { existing };
    };

    let habitId = switch (habitIdCounters.get(caller)) {
      case (null) { 0 };
      case (?counter) { counter };
    };

    let habit = {
      id = habitId;
      name;
      icon;
      createdAt = Time.now();
    };

    userHabits.add(habitId, habit);
    habits.add(caller, userHabits);

    userCompletions.add(habitId, List.empty<Text>());
    habitCompletions.add(caller, userCompletions);

    habitIdCounters.add(caller, habitId + 1);

    habit;
  };

  public shared ({ caller }) func renameHabit(habitId : Nat, newName : Text) : async Habit {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can rename habits");
    };

    let userHabits = switch (habits.get(caller)) {
      case (null) { Map.empty<Nat, Habit>() };
      case (?existing) { existing };
    };

    switch (userHabits.get(habitId)) {
      case (null) { Runtime.trap("Habit not found") };
      case (?habit) {
        let updatedHabit = {
          id = habit.id;
          name = newName;
          icon = habit.icon;
          createdAt = habit.createdAt;
        };
        userHabits.add(habitId, updatedHabit);
        habits.add(caller, userHabits);
        updatedHabit;
      };
    };
  };

  public shared ({ caller }) func deleteHabit(habitId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete habits");
    };

    let userHabits = switch (habits.get(caller)) {
      case (null) { Map.empty<Nat, Habit>() };
      case (?existing) { existing };
    };

    if (not userHabits.containsKey(habitId)) {
      Runtime.trap("Habit not found");
    };

    userHabits.remove(habitId);
    habits.add(caller, userHabits);

    let userCompletions = switch (habitCompletions.get(caller)) {
      case (null) { Map.empty<Nat, List.List<Text>>() };
      case (?existing) { existing };
    };
    userCompletions.remove(habitId);
    habitCompletions.add(caller, userCompletions);
  };

  public query ({ caller }) func getHabits() : async [Habit] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habits");
    };

    let userHabits = switch (habits.get(caller)) {
      case (null) { Map.empty<Nat, Habit>() };
      case (?existing) { existing };
    };

    userHabits.values().toArray();
  };

  public shared ({ caller }) func toggleCompletion(habitId : Nat, date : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can toggle completions");
    };

    let userCompletions = switch (habitCompletions.get(caller)) {
      case (null) { Map.empty<Nat, List.List<Text>>() };
      case (?existing) { existing };
    };

    switch (userCompletions.get(habitId)) {
      case (null) {
        let newCompletions = List.empty<Text>();
        newCompletions.add(date);
        userCompletions.add(habitId, newCompletions);
        habitCompletions.add(caller, userCompletions);
      };
      case (?dates) {
        let datesArray = dates.toArray();
        let existing = datesArray.find(func(d) { d == date });
        switch (existing) {
          case (null) {
            dates.add(date);
          };
          case (?_found) {
            let newDates = List.empty<Text>();
            for (d in dates.values()) {
              if (d != date) {
                newDates.add(d);
              };
            };
            userCompletions.add(habitId, newDates);
            habitCompletions.add(caller, userCompletions);
          };
        };
      };
    };
  };

  public query ({ caller }) func getCompletions(habitId : Nat) : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view completions");
    };

    let userCompletions = switch (habitCompletions.get(caller)) {
      case (null) { Map.empty<Nat, List.List<Text>>() };
      case (?existing) { existing };
    };

    let completionsList = switch (userCompletions.get(habitId)) {
      case (null) { List.empty<Text>() };
      case (?completions) { completions };
    };

    completionsList.toArray();
  };

  public query ({ caller }) func getCompletedHabitsByDate(date : Text) : async [Habit] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view completed habits");
    };

    let userHabits = switch (habits.get(caller)) {
      case (null) { Map.empty<Nat, Habit>() };
      case (?existing) { existing };
    };

    let userCompletions = switch (habitCompletions.get(caller)) {
      case (null) { Map.empty<Nat, List.List<Text>>() };
      case (?existing) { existing };
    };

    let completedHabits = List.empty<Habit>();

    for ((habitId, habit) in userHabits.entries()) {
      let completionsList = switch (userCompletions.get(habitId)) {
        case (null) { List.empty<Text>() };
        case (?c) { c };
      };
      let completionsArray = completionsList.toArray();
      let hasCompletion = completionsArray.find(func(d) { d == date });
      switch (hasCompletion) {
        case (null) {};
        case (?_) { completedHabits.add(habit) };
      };
    };

    completedHabits.toArray();
  };

  public query ({ caller }) func getHabitsWithCompletions() : async [HabitWithCompletions] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view habits with completions");
    };

    let userHabits = switch (habits.get(caller)) {
      case (null) { Map.empty<Nat, Habit>() };
      case (?existing) { existing };
    };

    let userCompletions = switch (habitCompletions.get(caller)) {
      case (null) { Map.empty<Nat, List.List<Text>>() };
      case (?existing) { existing };
    };

    let results = List.empty<HabitWithCompletions>();

    for ((habitId, habit) in userHabits.entries()) {
      let completionsList = switch (userCompletions.get(habitId)) {
        case (null) { List.empty<Text>() };
        case (?c) { c };
      };
      let completionsArray = completionsList.toArray();
      results.add({ habit; completions = completionsArray });
    };

    results.toArray();
  };

  public query ({ caller }) func exportAllData() : async {
    habits : [Habit];
    completions : [(Nat, [Text])];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can export their data");
    };

    let userHabits = switch (habits.get(caller)) {
      case (null) { Map.empty<Nat, Habit>() };
      case (?existing) { existing };
    };

    let userCompletions = switch (habitCompletions.get(caller)) {
      case (null) { Map.empty<Nat, List.List<Text>>() };
      case (?existing) { existing };
    };

    let habitsList = userHabits.values().toArray();
    let completionsList = List.empty<(Nat, [Text])>();

    for ((habitId, completions) in userCompletions.entries()) {
      completionsList.add((habitId, completions.toArray()));
    };

    {
      habits = habitsList;
      completions = completionsList.toArray();
    };
  };
};
