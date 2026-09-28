/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Sendinvite1Inputs */

const en_teams_sendinvite1 = /** @type {(inputs: Teams_Sendinvite1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Send invite`)
};

const pt_teams_sendinvite1 = /** @type {(inputs: Teams_Sendinvite1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Enviar convite`)
};

/**
* | output |
* | --- |
* | "Send invite" |
*
* @param {Teams_Sendinvite1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_sendinvite1 = /** @type {((inputs?: Teams_Sendinvite1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Sendinvite1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_sendinvite1(inputs)
	return en_teams_sendinvite1(inputs)
});
export { teams_sendinvite1 as "teams.sendInvite" }