/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Softdelete1Inputs */

const en_teams_softdelete1 = /** @type {(inputs: Teams_Softdelete1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Delete team`)
};

const pt_teams_softdelete1 = /** @type {(inputs: Teams_Softdelete1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminar equipa`)
};

/**
* | output |
* | --- |
* | "Delete team" |
*
* @param {Teams_Softdelete1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_softdelete1 = /** @type {((inputs?: Teams_Softdelete1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Softdelete1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_softdelete1(inputs)
	return en_teams_softdelete1(inputs)
});
export { teams_softdelete1 as "teams.softDelete" }