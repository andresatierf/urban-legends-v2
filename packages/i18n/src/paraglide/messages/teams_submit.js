/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_SubmitInputs */

const en_teams_submit = /** @type {(inputs: Teams_SubmitInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Create team`)
};

const pt_teams_submit = /** @type {(inputs: Teams_SubmitInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criar equipa`)
};

/**
* | output |
* | --- |
* | "Create team" |
*
* @param {Teams_SubmitInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_submit = /** @type {((inputs?: Teams_SubmitInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_SubmitInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_submit(inputs)
	return en_teams_submit(inputs)
});
export { teams_submit as "teams.submit" }