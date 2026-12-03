const Profile = require("../wrappers/profile");

// Level item up STW 1
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.targetItemId) {
        profileHandler.changeItemAttribute(req.body.targetItemId, "level", profile.items[req.body.targetItemId].attributes.level + 1);
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
