const Profile = require("../wrappers/profile");

// Assign worker to squad STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.characterId) {
        for (var key in profile.items) {
            if (profile.items[key].hasOwnProperty('attributes')) {
                if (profile.items[key].attributes.hasOwnProperty('squad_id') && profile.items[key].attributes.hasOwnProperty('squad_slot_idx')) {
                    if (profile.items[key].attributes.squad_id != "" && profile.items[key].attributes.squad_slot_idx != -1) {
                        if (profile.items[key].attributes.squad_id.toLowerCase() == req.body.squadId.toLowerCase() && profile.items[key].attributes.squad_slot_idx == req.body.slotIndex) {
                            profileHandler.changeItemAttribute(key, "squad_id", "");
                            profileHandler.changeItemAttribute(key, "squad_slot_idx", 0);
                        }
                    }
                }
            }
        }
    }

    if (req.body.characterId) {
        profileHandler.changeItemAttribute(req.body.characterId, "squad_id", req.body.squadId || "");
        profileHandler.changeItemAttribute(req.body.characterId, "squad_slot_idx", req.body.slotIndex || 0);
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "profile0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
