/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Confirmbody_Open2Inputs */

const en_managemissions_confirmbody_open2 = /** @type {(inputs: Managemissions_Confirmbody_Open2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Every Player is notified and Teams can claim it. An opened mission can't be deleted.`)
};

const pt_managemissions_confirmbody_open2 = /** @type {(inputs: Managemissions_Confirmbody_Open2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todos os Jogadores são notificados e as Equipas podem reivindicá-la. Uma missão aberta não pode ser eliminada.`)
};

/**
* | output |
* | --- |
* | "Every Player is notified and Teams can claim it. An opened mission can't be deleted." |
*
* @param {Managemissions_Confirmbody_Open2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_confirmbody_open2 = /** @type {((inputs?: Managemissions_Confirmbody_Open2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Confirmbody_Open2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_confirmbody_open2(inputs)
	return en_managemissions_confirmbody_open2(inputs)
});
export { managemissions_confirmbody_open2 as "manageMissions.confirmBody.open" }