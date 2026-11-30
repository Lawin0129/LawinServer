const fs = require("fs");
const functions = require("../../utils/functions");

// Open llama STW
module.exports = async (req, profile) => {
    const cardpackData = require("./../../../responses/Campaign/cardPackData.json");

    // do not change any of these or you will end up breaking it
    var ApplyProfileChanges = [];
    var Notifications = [];
    var StatChanged = false;

    if (req.body.cardPackItemId) {
        Notifications.push({
            "type": "cardPackResult",
            "primary": true,
            "lootGranted": {
                "tierGroupName": profile.items[req.body.cardPackItemId].templateId.split(":")[1],
                "items": []
            },
            "displayLevel": 0
        })

        if (cardpackData.choiceCardPacks.includes(profile.items[req.body.cardPackItemId].templateId)) {
            var ChosenItem = profile.items[req.body.cardPackItemId].attributes.options[req.body.selectionIdx];
            var Item = {"templateId":ChosenItem.itemType,"attributes":ChosenItem.attributes,"quantity":ChosenItem.quantity};
            const ID = functions.MakeID();

            profile.items[ID] = Item;

            ApplyProfileChanges.push({
                "changeType": "itemAdded",
                "itemId": ID,
                "item": Item
            })

            Notifications[0].lootGranted.items.push({
                "itemType": Item.templateId,
                "itemGuid": ID,
                "itemProfile": req.query.profileId,
                "attributes": Item.attributes,
                "quantity": Item.quantity
            })
        } else {
            for (var i = 0; i < 10; i++) {
                const ID = functions.MakeID();
                var ItemIDS = cardpackData.default;
                var randomNumber = Math.floor(Math.random() * ItemIDS.length);
                var Item = {"templateId":ItemIDS[randomNumber],"attributes":{"legacy_alterations":[],"max_level_bonus":0,"level":1,"refund_legacy_item":false,"item_seen":false,"alterations":["","","","","",""],"xp":0,"refundable":false,"alteration_base_rarities":[],"favorite":false},"quantity":1};
                if (ItemIDS[randomNumber].toLowerCase().startsWith("worker:")) {
                    Item.attributes = functions.MakeSurvivorAttributes(ItemIDS[randomNumber]);
                }
    
                if (Math.random() < 0.1) { // 10% (could be dfferent) chance of getting a choice CardPack.
                    var CPTemplateId = cardpackData.choiceCardPacks[Math.floor(Math.random() * cardpackData.choiceCardPacks.length)];
                    var CPItem = {"templateId":CPTemplateId,"attributes":{"level":1,"pack_source":"Store","options":[]},"quantity":1}
                    ItemIDS = cardpackData[CPTemplateId.toLowerCase()] || cardpackData.default;

                    for (var x = 0; x < 2; x++) {
                        randomNumber = Math.floor(Math.random() * ItemIDS.length);
                        Item = {"itemType":ItemIDS[randomNumber],"attributes":{"legacy_alterations":[],"max_level_bonus":0,"level":1,"refund_legacy_item":false,"item_seen":false,"alterations":["","","","","",""],"xp":0,"refundable":false,"alteration_base_rarities":[],"favorite":false},"quantity":1};
                        if (ItemIDS[randomNumber].toLowerCase().startsWith("worker:")) {
                            Item.attributes = functions.MakeSurvivorAttributes(ItemIDS[randomNumber]);
                        }
                        ItemIDS.splice(ItemIDS.indexOf(ItemIDS[randomNumber]), 1);
                        CPItem.attributes.options.push(Item);
                    }
                    Item = CPItem;
                }
    
                profile.items[ID] = Item;
    
                ApplyProfileChanges.push({
                    "changeType": "itemAdded",
                    "itemId": ID,
                    "item": Item
                })
    
                Notifications[0].lootGranted.items.push({
                    "itemType": ItemIDS[randomNumber],
                    "itemGuid": ID,
                    "itemProfile": req.query.profileId,
                    "attributes": Item.attributes,
                    "quantity": 1
                })
            }
        }

        if (profile.items[req.body.cardPackItemId].quantity <= 1) {
            delete profile.items[req.body.cardPackItemId]

            ApplyProfileChanges.push({
                "changeType": "itemRemoved",
                "itemId": req.body.cardPackItemId
            })
        }

        try {
            profile.items[req.body.cardPackItemId].quantity -= 1;

            ApplyProfileChanges.push({
                "changeType": "itemQuantityChanged",
                "itemId": req.body.cardPackItemId,
                "quantity": profile.items[req.body.cardPackItemId].quantity
            })
        } catch (err) {}

        StatChanged = true;
    }

    if (StatChanged == true) {
        profile.rvn += 1;
        profile.commandRevision += 1;

        fs.writeFileSync(`./profiles/${req.query.profileId || "campaign"}.json`, JSON.stringify(profile, null, 2));
    }

    return {
        profileChanges: ApplyProfileChanges,
        notifications: Notifications
    };
};
