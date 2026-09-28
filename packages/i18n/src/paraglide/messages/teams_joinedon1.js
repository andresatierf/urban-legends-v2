/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Teams_Joinedon1Inputs */

const en_teams_joinedon1 = /** @type {(inputs: Teams_Joinedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Joined ${i?.date}`)
};

const pt_teams_joinedon1 = /** @type {(inputs: Teams_Joinedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Entrou a ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Joined {date}" |
*
* @param {Teams_Joinedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_joinedon1 = /** @type {((inputs: Teams_Joinedon1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Joinedon1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_joinedon1(inputs)
	return en_teams_joinedon1(inputs)
});
export { teams_joinedon1 as "teams.joinedOn" }