const Profile = require("../wrappers/profile");

// Hero equipping STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.loadoutId && req.body.slotName) {
        var TargetSlot = req.body.slotName.toLowerCase();
        var HeroIDLower = req.body.heroId.toLowerCase();
        var ValidSlots = ["commanderslot", "followerslot1", "followerslot2", "followerslot3", "followerslot4", "followerslot5"];

        if (ValidSlots.includes(TargetSlot)) {
            var CrewMembers = profile.items[req.body.loadoutId].attributes.crew_members;

            for (var slot of ValidSlots) {
                if (CrewMembers[slot] && CrewMembers[slot].toLowerCase() == HeroIDLower) {
                    CrewMembers[slot] = "";
                }
            }

            CrewMembers[TargetSlot] = req.body.heroId;
            profileHandler.changeItemAttribute(req.body.loadoutId, "crew_members", CrewMembers);
            StatChanged = true;
        }
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
