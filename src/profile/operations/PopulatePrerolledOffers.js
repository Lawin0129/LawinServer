const functions = require("../../utils/functions");
const Profile = require("../wrappers/profile");

// Add items to StW X-Ray Llamas
module.exports = async (req, profile) => {
    const cardpackData = require("./../../../responses/Campaign/cardPackData.json");

    // do not change any of these or you will end up breaking it
    const profileHandler = new Profile(profile);
    var StatChanged = false;

    var date = new Date().toISOString();

    for (var key in profile.items) {
        if (profile.items[key].templateId.toLowerCase() == "prerolldata:preroll_basic") {
            if (date > profile.items[key].attributes.expiration) {
                profile.items[key].attributes.items = [];

                for (var i = 0; i < 10; i++) {
                    var ItemIDS = cardpackData.default;
                    var randomNumber = Math.floor(Math.random() * ItemIDS.length);
                    var Item = {"itemType":ItemIDS[randomNumber],"attributes":{"legacy_alterations":[],"max_level_bonus":0,"level":1,"refund_legacy_item":false,"item_seen":false,"alterations":["","","","","",""],"xp":0,"refundable":false,"alteration_base_rarities":[],"favorite":false},"quantity":1};
                    if (ItemIDS[randomNumber].toLowerCase().startsWith("worker:")) {
                        Item.attributes = functions.MakeSurvivorAttributes(ItemIDS[randomNumber]);
                    }
        
                    if (Math.random() < 0.1) { // 10% (could be dfferent) chance of getting a choice Cardpack.
                        var CPTemplateId = cardpackData.choiceCardPacks[Math.floor(Math.random() * cardpackData.choiceCardPacks.length)];
                        var CPItem = {"itemType":CPTemplateId,"attributes":{"level":1,"pack_source":"Store","options":[]},"quantity":1}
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

                    profile.items[key].attributes.items.push(Item)
                }

                profileHandler.changeItemAttribute(key, "items", profile.items[key].attributes.items);

                profileHandler.changeItemAttribute(key, "expiration", new Date().toISOString().split("T")[0] + "T23:59:59.999Z");

                StatChanged = true;
            }
        }
    }

    if (StatChanged == true) {
        profileHandler.saveProfile(`./profiles/${req.query.profileId || "campaign"}.json`);
    }

    return {
        profileChanges: profileHandler.profileChanges
    };
};
