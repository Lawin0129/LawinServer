const Profile = require("../wrappers/profile");

// Set BR Banner 2
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.bannerIconTemplateName && req.body.bannerColorTemplateName && req.body.lockerItem) {
        profileHandler.changeItemAttribute(req.body.lockerItem, "banner_icon_template", req.body.bannerIconTemplateName);
        profileHandler.changeItemAttribute(req.body.lockerItem, "banner_color_template", req.body.bannerColorTemplateName);
        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "athena"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
