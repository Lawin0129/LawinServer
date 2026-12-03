const functions = require("../../utils/functions");
const Profile = require("../wrappers/profile");

// Transform items STW
module.exports = async (req, profile) => {
    var transformItemIDS = require("./../../../responses/Campaign/transformItemIDS.json");

    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var Notifications = [];
    var StatChanged = false;

    if (req.body.sacrificeItemIds && req.body.transmogKeyTemplateId) {
        for (var i in req.body.sacrificeItemIds) {
            var id = req.body.sacrificeItemIds[i];

            profileHandler.removeItem(id);
        }

        if (transformItemIDS.hasOwnProperty(req.body.transmogKeyTemplateId)) {
            transformItemIDS = transformItemIDS[req.body.transmogKeyTemplateId]
        }
        else {
            transformItemIDS = require("./../../../responses/Campaign/cardPackData.json").default;
        }

        const randomNumber = Math.floor(Math.random() * transformItemIDS.length);
        var Item = { "templateId": transformItemIDS[randomNumber], "attributes": { "legacy_alterations": [], "max_level_bonus": 0, "level": 1, "refund_legacy_item": false, "item_seen": false, "alterations": ["", "", "", "", "", ""], "xp": 0, "refundable": false, "alteration_base_rarities": [], "favorite": false }, "quantity": 1 };
        if (transformItemIDS[randomNumber].toLowerCase().startsWith("worker:")) {
            Item.attributes = functions.MakeSurvivorAttributes(transformItemIDS[randomNumber]);
        }

        const ID = profileHandler.addItem(Item).newItemId;

        Notifications.push({
            "type": "transmogResult",
            "primary": true,
            "transmoggedItems": [
                {
                    "itemType": profile.items[ID].templateId,
                    "itemGuid": ID,
                    "itemProfile": req.query.profileId || "campaign",
                    "attributes": profile.items[ID].attributes,
                    "quantity": 1
                }
            ]
        })

        StatChanged = true;
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges,
        notifications: Notifications
    };
};
