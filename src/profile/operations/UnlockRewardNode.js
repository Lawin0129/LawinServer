const functions = require("../../utils/functions");
const Profile = require("../wrappers/profile");

// Open Winterfest presents (11.31, 19.01, 23.10, 33.11, 39.11 & 44.10)
module.exports = async (req, profile) => {
    const common_core = require("./../../../profiles/common_core.json");
    const WinterFestIDS = require("./../../../responses/Athena/winterfestRewards.json");
    const memory = functions.GetVersionInfo(req);

    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    const commonCoreHandler = new Profile(common_core);
    var MultiUpdate = [];
    var StatChanged = false;
    var CommonCoreChanged = false;
    var ItemExists = false;
    var Season = "Season" + memory.season;

    let GiftBox = {"templateId":"GiftBox:gb_winterfestreward","attributes":{"max_level_bonus":0,"fromAccountId":"","lootList":[],"level":1,"item_seen":false,"xp":0,"giftedOn":new Date().toISOString(),"params":{"SubGame":"Athena","winterfestGift":"true"},"favorite":false},"quantity":1};

    if (req.body.nodeId && req.body.rewardGraphId) {
        for (var i = 0; i < WinterFestIDS[Season][req.body.nodeId].length; i++) {
            var ID;
            Reward = WinterFestIDS[Season][req.body.nodeId][i]

            if (Reward.toLowerCase().startsWith("homebasebannericon:")) {
                if (CommonCoreChanged == false) {
                    MultiUpdate.push({
                        "profileRevision": common_core.rvn || 0,
                        "profileId": "common_core",
                        "profileChangesBaseRevision": common_core.rvn || 0,
                        "profileChanges": [],
                        "profileCommandRevision": common_core.commandRevision || 0,
                    })

                    CommonCoreChanged = true;
                }

                for (var key in common_core.items) {
                    if (common_core.items[key].templateId.toLowerCase() == Reward.toLowerCase()) {
                        commonCoreHandler.changeItemAttribute(key, "item_seen", false);
                        ID = key;
                        ItemExists = true;
                    }
                }

                if (ItemExists == false) {
                    ID = commonCoreHandler.addItem({
                        "templateId": Reward,
                        "attributes": {
                            "max_level_bonus": 0,
                            "level": 1,
                            "item_seen": false,
                            "xp": 0,
                            "variants": [],
                            "favorite": false
                        },
                        "quantity": 1
                    }).newItemId;
                }

                ItemExists = false;

                GiftBox.attributes.lootList.push({"itemType":Reward,"itemGuid":ID,"itemProfile":"common_core","attributes":{"creation_time":new Date().toISOString()},"quantity":1})
            }

            if (!Reward.toLowerCase().startsWith("homebasebannericon:")) {
                for (var key in profile.items) {
                    if (profile.items[key].templateId.toLowerCase() == Reward.toLowerCase()) {
                        profileHandler.changeItemAttribute(key, "item_seen", false);
                        ID = key;
                        ItemExists = true;
                    }
                }

                if (ItemExists == false) {
                    ID = profileHandler.addItem({
                        "templateId": Reward,
                        "attributes": {
                            "max_level_bonus": 0,
                            "level": 1,
                            "item_seen": false,
                            "xp": 0,
                            "variants": [],
                            "favorite": false
                        },
                        "quantity": 1
                    }).newItemId;
                }

                ItemExists = false;

                GiftBox.attributes.lootList.push({"itemType":Reward,"itemGuid":ID,"itemProfile":"athena","attributes":{"creation_time":new Date().toISOString()},"quantity":1})
            }
        }
        profile.items[req.body.rewardGraphId].attributes.reward_keys[0].unlock_keys_used += 1;
        profile.items[req.body.rewardGraphId].attributes.reward_nodes_claimed.push(req.body.nodeId);

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.addItem(GiftBox);

        profileHandler.changeItemAttribute(req.body.rewardGraphId, "reward_keys", profile.items[req.body.rewardGraphId].attributes.reward_keys);
        profileHandler.changeItemAttribute(req.body.rewardGraphId, "reward_nodes_claimed", profile.items[req.body.rewardGraphId].attributes.reward_nodes_claimed);

        if (memory.season === 11 || memory.season === 44) {
            const key = `S${memory.season}_GIFT_KEY`;
            const item = profile.items[key];

            if (item && item.quantity > 0) {
                profileHandler.changeItemQuantity(key, item.quantity - 1);
            }
        }

        profileHandler.saveProfile(`./profiles/${req.query.profileId || "athena"}.json`);
        if (CommonCoreChanged == true) {
            commonCoreHandler.saveProfile("./profiles/common_core.json");

            MultiUpdate[0].profileChanges = commonCoreHandler.profileChanges;
            MultiUpdate[0].profileRevision = common_core.rvn || 0;
            MultiUpdate[0].profileCommandRevision = common_core.commandRevision || 0;
        }
    }

    return {
        profileChanges: profileHandler.profileChanges,
        multiUpdate: MultiUpdate
    };
};
