const Profile = require("../wrappers/profile");

// Set BR Banner 1
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.homebaseBannerIconId && req.body.homebaseBannerColorId) {
        profileHandler.changeStat("banner_icon", req.body.homebaseBannerIconId);
        profileHandler.changeStat("banner_color", req.body.homebaseBannerColorId);
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile("./profiles/athena.json");
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};

// this operation always uses the athena profile
module.exports.profileId = "athena";
