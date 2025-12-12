const bcrypt = require("bcryptjs");
const passwordhash = async (password) => {
    try {
        const hashpassword = await bcrypt.hash(password, 10);
        return hashpassword;
    } catch (e) {
        console.log(e);
    }
};
module.exports = { passwordhash };
