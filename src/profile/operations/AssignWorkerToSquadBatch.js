const Profile = require("../wrappers/profile");

// Assign multiple workers to squad STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.characterIds && req.body.squadIds && req.body.slotIndices) {
        for (var i in req.body.characterIds) {
            for (var key in profile.items) {
                if (profile.items[key].hasOwnProperty('attributes')) {
                    if (profile.items[key].attributes.hasOwnProperty('squad_id') && profile.items[key].attributes.hasOwnProperty('squad_slot_idx')) {
                        if (profile.items[key].attributes.squad_id != "" && profile.items[key].attributes.squad_slot_idx != -1) {
                            if (profile.items[key].attributes.squad_id.toLowerCase() == req.body.squadIds[i].toLowerCase() && profile.items[key].attributes.squad_slot_idx == req.body.slotIndices[i]) {
                                profileHandler.changeItemAttribute(key, "squad_id", "");
                                profileHandler.changeItemAttribute(key, "squad_slot_idx", 0);
                            }
                        }
                    }
                }
            }

            profileHandler.changeItemAttribute(req.body.characterIds[i], "squad_id", req.body.squadIds[i] || "");
            profileHandler.changeItemAttribute(req.body.characterIds[i], "squad_slot_idx", req.body.slotIndices[i] || 0);
        }

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "profile0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
