const Profile = require("../wrappers/profile");

// Refund V-Bucks purchase
module.exports = async (req, profile) => {
    const ItemProfile = require("./../../../profiles/athena.json");

    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    const itemProfileHandler = new Profile(ItemProfile);
    var MultiUpdate = [];
    var StatChanged = false;

    var ItemGuids = [];

    if (req.body.purchaseId) {
        MultiUpdate.push({
            "profileRevision": ItemProfile.rvn || 0,
            "profileId": "athena",
            "profileChangesBaseRevision": ItemProfile.rvn || 0,
            "profileChanges": [],
            "profileCommandRevision": ItemProfile.commandRevision || 0,
        })

        profile.stats.attributes.mtx_purchase_history.refundsUsed += 1;
        profile.stats.attributes.mtx_purchase_history.refundCredits -= 1;

        for (var i in profile.stats.attributes.mtx_purchase_history.purchases) {
            if (profile.stats.attributes.mtx_purchase_history.purchases[i].purchaseId == req.body.purchaseId) {
                for (var x in profile.stats.attributes.mtx_purchase_history.purchases[i].lootResult) {
                    ItemGuids.push(profile.stats.attributes.mtx_purchase_history.purchases[i].lootResult[x].itemGuid)
                }

                profile.stats.attributes.mtx_purchase_history.purchases[i].refundDate = new Date().toISOString();

                for (var key in profile.items) {
                    if (profile.items[key].templateId.toLowerCase().startsWith("currency:mtx")) {
                        if (profile.items[key].attributes.platform.toLowerCase() == profile.stats.attributes.current_mtx_platform.toLowerCase() || profile.items[key].attributes.platform.toLowerCase() == "shared") {
                            profileHandler.changeItemQuantity(key, profile.items[key].quantity + profile.stats.attributes.mtx_purchase_history.purchases[i].totalMtxPaid);

                            break;
                        }
                    }
                }
            }
        }

        for (var i in ItemGuids) {
			try {
				itemProfileHandler.removeItem(ItemGuids[i]);
			} catch (err) {}
        }

        profileHandler.changeStat("mtx_purchase_history", profile.stats.attributes.mtx_purchase_history);

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "common_core"}.json`);
        itemProfileHandler.saveProfile(`./profiles/athena.json`);

        MultiUpdate[0].profileChanges = itemProfileHandler.profileChanges;
        MultiUpdate[0].profileRevision = ItemProfile.rvn || 0;
        MultiUpdate[0].profileCommandRevision = ItemProfile.commandRevision || 0;
    }

    return {
        profileChanges: profileHandler.profileChanges,
        multiUpdate: MultiUpdate
    };
};
