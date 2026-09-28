/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Removetitle1Inputs */

const en_teams_removetitle1 = /** @type {(inputs: Teams_Removetitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remove ${i?.name} from the Team?`)
};

const pt_teams_removetitle1 = /** @type {(inputs: Teams_Removetitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Remover ${i?.name} da Equipa?`)
};

/**
* | output |
* | --- |
* | "Remove {name} from the Team?" |
*
* @param {Teams_Removetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_removetitle1 = /** @type {((inputs: Teams_Removetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Removetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_removetitle1(inputs)
	return en_teams_removetitle1(inputs)
});
export { teams_removetitle1 as "teams.removeTitle" }