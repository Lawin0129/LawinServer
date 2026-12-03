const Profile = require("../wrappers/profile");

// Set support a creator code
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    const SupportedCodes = require("./../../../responses/SAC.json");
    SupportedCodes.forEach(code => {
        if (req.body.affiliateName.toLowerCase() == code.toLowerCase() || req.body.affiliateName == "") {
            profile.stats.attributes.mtx_affiliate_set_time = new Date().toISOString();
            profile.stats.attributes.mtx_affiliate = req.body.affiliateName;
            
            StatChanged = true;
        }
    })

    if (StatChanged == true) {
        profileHandler.changeStat("mtx_affiliate_set_time", profile.stats.attributes.mtx_affiliate_set_time);
        profileHandler.changeStat("mtx_affiliate", profile.stats.attributes.mtx_affiliate);

        profileHandler.saveProfile("./profiles/common_core.json");
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};

// this operation always uses the common_core profile
module.exports.profileId = "common_core";
