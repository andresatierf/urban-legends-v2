/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} User_DeletedInputs */

const en_user_deleted = /** @type {(inputs: User_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deleted user`)
};

const pt_user_deleted = /** @type {(inputs: User_DeletedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Utilizador eliminado`)
};

/**
* | output |
* | --- |
* | "Deleted user" |
*
* @param {User_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const user_deleted = /** @type {((inputs?: User_DeletedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<User_DeletedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_user_deleted(inputs)
	return en_user_deleted(inputs)
});
export { user_deleted as "user.deleted" }