const Profile = require("../wrappers/profile");

// Destroy item STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.itemIds) {
        for (var i in req.body.itemIds) {
            var id = req.body.itemIds[i];
            profileHandler.removeItem(id);
        }

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "theater0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
