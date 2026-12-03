const Profile = require("../wrappers/profile");

// Disassemble items STW
module.exports = async (req, profile) => {
    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    if (req.body.targetItemIdAndQuantityPairs) {
        for (var i in req.body.targetItemIdAndQuantityPairs) {
            var id = req.body.targetItemIdAndQuantityPairs[i].itemId;
            var quantity = Number(req.body.targetItemIdAndQuantityPairs[i].quantity);
            var orig_quantity = Number(profile.items[id].quantity);

            if (quantity >= orig_quantity) {
                profileHandler.removeItem(id);
            }

            if (quantity < orig_quantity) {
                profileHandler.changeItemQuantity(id, profile.items[id].quantity - quantity);
            }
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
