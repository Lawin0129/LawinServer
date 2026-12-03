const Profile = require("../wrappers/profile");

// Assigning a Schematic to Defender
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.defenderId) {
        profileHandler.changeItemAttribute(req.body.defenderId, "weapon_schematic", req.body.weaponSchematicId || "");
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
