const Profile = require("../wrappers/profile");

// Clear hero loadout STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.loadoutId) {
        profileHandler.changeItemAttribute(req.body.loadoutId, "team_perk", "");
        profileHandler.changeItemAttribute(req.body.loadoutId, "crew_members", {
            followerslot5: "",
            followerslot4: "",
            followerslot3: "",
            followerslot2: "",
            followerslot1: "",
            commanderslot: profile.items[req.body.loadoutId].attributes.crew_members.commanderslot
        });
        profileHandler.changeItemAttribute(req.body.loadoutId, "gadgets", [
            {
                gadget: "",
                slot_index: 0
            },
            {
                gadget: "",
                slot_index: 1
            }
        ]);

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
