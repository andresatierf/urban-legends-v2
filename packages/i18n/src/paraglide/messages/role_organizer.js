/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Role_OrganizerInputs */

const en_role_organizer = /** @type {(inputs: Role_OrganizerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Organizer`)
};

const pt_role_organizer = /** @type {(inputs: Role_OrganizerInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Organizador`)
};

/**
* | output |
* | --- |
* | "Organizer" |
*
* @param {Role_OrganizerInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const role_organizer = /** @type {((inputs?: Role_OrganizerInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Role_OrganizerInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_role_organizer(inputs)
	return en_role_organizer(inputs)
});
export { role_organizer as "role.organizer" }