/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Messagelabel1Inputs */

const en_teams_messagelabel1 = /** @type {(inputs: Teams_Messagelabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Message (optional)`)
};

const pt_teams_messagelabel1 = /** @type {(inputs: Teams_Messagelabel1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mensagem (opcional)`)
};

/**
* | output |
* | --- |
* | "Message (optional)" |
*
* @param {Teams_Messagelabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_messagelabel1 = /** @type {((inputs?: Teams_Messagelabel1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Messagelabel1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_messagelabel1(inputs)
	return en_teams_messagelabel1(inputs)
});
export { teams_messagelabel1 as "teams.messageLabel" }