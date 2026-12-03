const Profile = require("../wrappers/profile");

// Set Homebase Name STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.homebaseName) {
        switch (req.query.profileId) {

            case "profile0":
                profile.stats.attributes.homebase.townName = req.body.homebaseName;
                profileHandler.changeStat("homebase", profile.stats.attributes.homebase);
                StatChanged = true;
                break;

            case "common_public":
                profileHandler.changeStat("homebase_name", req.body.homebaseName);
                StatChanged = true;
                break;

        }
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "profile0"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
