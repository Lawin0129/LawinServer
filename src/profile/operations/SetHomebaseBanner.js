const Profile = require("../wrappers/profile");

// Set STW banner
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.homebaseBannerIconId && req.body.homebaseBannerColorId) {
        switch (req.query.profileId) {

            case "profile0":
                profile.stats.attributes.homebase.bannerIconId = req.body.homebaseBannerIconId;
                profile.stats.attributes.homebase.bannerColorId = req.body.homebaseBannerColorId;
                profileHandler.changeStat("homebase", profile.stats.attributes.homebase);
                StatChanged = true;
                break;

            case "common_public":
                profileHandler.changeStat("banner_icon", req.body.homebaseBannerIconId);
                profileHandler.changeStat("banner_color", req.body.homebaseBannerColorId);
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
