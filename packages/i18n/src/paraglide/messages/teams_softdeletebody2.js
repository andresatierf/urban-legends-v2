/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Softdeletebody2Inputs */

const en_teams_softdeletebody2 = /** @type {(inputs: Teams_Softdeletebody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Its members leave it, its pending requests and invites are cancelled and its name is freed. Members are notified.`)
};

const pt_teams_softdeletebody2 = /** @type {(inputs: Teams_Softdeletebody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os membros saem, os pedidos e convites pendentes são cancelados e o nome fica livre. Os membros são avisados.`)
};

/**
* | output |
* | --- |
* | "Its members leave it, its pending requests and invites are cancelled and its name is freed. Members are notified." |
*
* @param {Teams_Softdeletebody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_softdeletebody2 = /** @type {((inputs?: Teams_Softdeletebody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Softdeletebody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_softdeletebody2(inputs)
	return en_teams_softdeletebody2(inputs)
});
export { teams_softdeletebody2 as "teams.softDeleteBody" }