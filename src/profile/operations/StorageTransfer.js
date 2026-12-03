const Profile = require("../wrappers/profile");

// Storage transfer STW
module.exports = async (req, theater0) => {
    const outpost0 = require("./../../../profiles/outpost0.json");

    // do not change any of these or you will end up breaking it
    const theater0Handler = new Profile(theater0);
    const outpost0Handler = new Profile(outpost0);
    var MultiUpdate = [];
    var StatChanged = false;

    if (req.body.transferOperations) {
        MultiUpdate.push({
            "profileRevision": outpost0.rvn || 0,
            "profileId": "outpost0",
            "profileChangesBaseRevision": outpost0.rvn || 0,
            "profileChanges": [],
            "profileCommandRevision": outpost0.commandRevision || 0,
        })

        for (var i in req.body.transferOperations) {
            if (req.body.transferOperations[i].toStorage == false) {
                let id = req.body.transferOperations[i].itemId;
                let body_quantity = Number(req.body.transferOperations[i].quantity);
                if (outpost0.items[id]) {
                    var outpost0_quantity = Number(outpost0.items[id].quantity);
                } else {
                    var outpost0_quantity = "Unknown";
                }
                if (theater0.items[id]) {
                    var theater0_quantity = Number(theater0.items[id].quantity);
                } else {
                    var theater0_quantity = "Unknown";
                }

                if (theater0.items[id] && outpost0.items[id]) {
                    if (outpost0_quantity > body_quantity) {
                        theater0Handler.changeItemQuantity(id, theater0.items[id].quantity + body_quantity);
                        outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity - body_quantity);
                    }

                    if (outpost0_quantity <= body_quantity) {
                        theater0Handler.changeItemQuantity(id, theater0.items[id].quantity + body_quantity);

                        outpost0Handler.removeItem(id);
                    }
                }

                if (!theater0.items[id] && outpost0.items[id]) {
                    const Item = JSON.parse(JSON.stringify(outpost0.items[id]));

                    if (outpost0_quantity > body_quantity) {
                        outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity - body_quantity);

                        Item.quantity = body_quantity;

                        theater0Handler.addItem(Item, id);
                    }

                    if (outpost0_quantity <= body_quantity) {
                        theater0Handler.addItem(Item, id);

                        outpost0Handler.removeItem(id);
                    }
                }
            }

            if (req.body.transferOperations[i].toStorage == true) {
                let id = req.body.transferOperations[i].itemId;
                let body_quantity = Number(req.body.transferOperations[i].quantity);
                if (outpost0.items[id]) {
                    var outpost0_quantity = Number(outpost0.items[id].quantity);
                } else {
                    var outpost0_quantity = "Unknown";
                }
                if (theater0.items[id]) {
                    var theater0_quantity = Number(theater0.items[id].quantity);
                } else {
                    var theater0_quantity = "Unknown";
                }

                if (outpost0.items[id] && theater0.items[id]) {
                    if (theater0_quantity > body_quantity) {
                        outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity + body_quantity);
                        theater0Handler.changeItemQuantity(id, theater0.items[id].quantity - body_quantity);
                    }

                    if (theater0_quantity <= body_quantity) {
                        outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity + body_quantity);

                        theater0Handler.removeItem(id);
                    }
                }

                if (!outpost0.items[id] && theater0.items[id]) {
                    const Item = JSON.parse(JSON.stringify(theater0.items[id]));

                    if (theater0_quantity > body_quantity) {
                        theater0Handler.changeItemQuantity(id, theater0.items[id].quantity - body_quantity);

                        Item.quantity = body_quantity;

                        outpost0Handler.addItem(Item, id);
                    }

                    if (theater0_quantity <= body_quantity) {
                        outpost0Handler.addItem(Item, id);

                        theater0Handler.removeItem(id);
                    }
                }
            }
        }

        StatChanged = true;
    }

    if (req.body.theaterToOutpostItems && req.body.outpostToTheaterItems) {
        MultiUpdate.push({
            "profileRevision": outpost0.rvn || 0,
            "profileId": "outpost0",
            "profileChangesBaseRevision": outpost0.rvn || 0,
            "profileChanges": [],
            "profileCommandRevision": outpost0.commandRevision || 0,
        })

        for (var i in req.body.theaterToOutpostItems) {
            let id = req.body.theaterToOutpostItems[i].itemId;
            let body_quantity = Number(req.body.theaterToOutpostItems[i].quantity);
            if (outpost0.items[id]) {
                var outpost0_quantity = Number(outpost0.items[id].quantity);
            } else {
                var outpost0_quantity = "Unknown";
            }
            if (theater0.items[id]) {
                var theater0_quantity = Number(theater0.items[id].quantity);
            } else {
                var theater0_quantity = "Unknown";
            }

            if (outpost0.items[id] && theater0.items[id]) {
                if (theater0_quantity > body_quantity) {
                    outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity + body_quantity);
                    theater0Handler.changeItemQuantity(id, theater0.items[id].quantity - body_quantity);
                }

                if (theater0_quantity <= body_quantity) {
                    outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity + body_quantity);

                    theater0Handler.removeItem(id);
                }
            }

            if (!outpost0.items[id] && theater0.items[id]) {
                const Item = JSON.parse(JSON.stringify(theater0.items[id]));

                if (theater0_quantity > body_quantity) {
                    theater0Handler.changeItemQuantity(id, theater0.items[id].quantity - body_quantity);

                    Item.quantity = body_quantity;

                    outpost0Handler.addItem(Item, id);
                }

                if (theater0_quantity <= body_quantity) {
                    outpost0Handler.addItem(Item, id);

                    theater0Handler.removeItem(id);
                }
            }
        }

            for (var i in req.body.outpostToTheaterItems) {
                let id = req.body.outpostToTheaterItems[i].itemId;
                let body_quantity = Number(req.body.outpostToTheaterItems[i].quantity);
                if (outpost0.items[id]) {
                    var outpost0_quantity = Number(outpost0.items[id].quantity);
                } else {
                    var outpost0_quantity = "Unknown";
                }
                if (theater0.items[id]) {
                    var theater0_quantity = Number(theater0.items[id].quantity);
                } else {
                    var theater0_quantity = "Unknown";
                }

                if (theater0.items[id] && outpost0.items[id]) {
                    if (outpost0_quantity > body_quantity) {
                        theater0Handler.changeItemQuantity(id, theater0.items[id].quantity + body_quantity);
                        outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity - body_quantity);
                    }

                    if (outpost0_quantity <= body_quantity) {
                        theater0Handler.changeItemQuantity(id, theater0.items[id].quantity + body_quantity);

                        outpost0Handler.removeItem(id);
                    }
                }

                if (!theater0.items[id] && outpost0.items[id]) {
                    const Item = JSON.parse(JSON.stringify(outpost0.items[id]));

                    if (outpost0_quantity > body_quantity) {
                        outpost0Handler.changeItemQuantity(id, outpost0.items[id].quantity - body_quantity);

                        Item.quantity = body_quantity;

                        theater0Handler.addItem(Item, id);
                    }

                    if (outpost0_quantity <= body_quantity) {
                        theater0Handler.addItem(Item, id);

                        outpost0Handler.removeItem(id);
                    }
                }
            }

        StatChanged = true;
    }

    if (StatChanged == true) {
        theater0Handler.saveProfile("./profiles/theater0.json");
        outpost0Handler.saveProfile("./profiles/outpost0.json");

        MultiUpdate[0].profileChanges = outpost0Handler.profileChanges;
        MultiUpdate[0].profileRevision = outpost0.rvn || 0;
        MultiUpdate[0].profileCommandRevision = outpost0.commandRevision || 0;
    }

    return {
        profileChanges: theater0Handler.profileChanges,
        multiUpdate: MultiUpdate
    };
};

// this operation always uses the theater0 profile
module.exports.profileId = "theater0";
