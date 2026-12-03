const Profile = require("../wrappers/profile");

// Reset upgrade levels STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;
    
    for (var key in profile.items) {
        if (profile.items[key].templateId.toLowerCase().startsWith("homebasenode:skilltree_")) {
            profileHandler.changeItemQuantity(key, 0);
        }
    }

    StatChanged = true;

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
