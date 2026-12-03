const fs = require("fs");
const functions = require("../../utils/functions");

class Profile {
    constructor(profile) {
        this.profile = profile;
        this.profileChanges = [];
        this.baseRvn = profile.rvn || 0;
        this.baseCommandRvn = profile.commandRevision || 0;
    }

    saveProfile(filePath) {
        if (this.profileChanges.length > 0) {
            this.profile.rvn += 1;
            this.profile.commandRevision += 1;
            this.profile.updated = new Date().toISOString();
        }

        fs.writeFileSync(filePath, JSON.stringify(this.profile, null, 2));
    }

    addItem(itemObj, itemId) {
        let newItemId = itemId || functions.MakeID();

        while (this.profile.items[newItemId]) {
            newItemId = functions.MakeID();
        }

        this.profile.items[newItemId] = itemObj;
        this.profileChanges.push({
            changeType: "itemAdded",
            itemId: newItemId,
            item: itemObj
        });

        return {
            newItemId: newItemId
        };
    }

    removeItem(itemId) {
        delete this.profile.items[itemId];
        this.profileChanges.push({
            changeType: "itemRemoved",
            itemId: itemId
        });

        return true;
    }

    changeItemQuantity(itemId, quantity) {
        this.profile.items[itemId].quantity = quantity;
        this.profileChanges.push({
            changeType: "itemQuantityChanged",
            itemId: itemId,
            quantity: quantity
        });

        return true;
    }

    changeItemAttribute(itemId, attributeName, attributeValue) {
        this.profile.items[itemId].attributes[attributeName] = attributeValue;
        this.profileChanges.push({
            changeType: "itemAttrChanged",
            itemId: itemId,
            attributeName: attributeName,
            attributeValue: attributeValue
        });

        return true;
    }

    changeStat(statName, statValue) {
        this.profile.stats.attributes[statName] = statValue;
        this.profileChanges.push({
            changeType: "statModified",
            name: statName,
            value: statValue
        });

        return true;
    }
}

module.exports = Profile;
