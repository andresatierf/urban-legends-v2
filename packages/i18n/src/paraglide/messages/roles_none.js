/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Roles_NoneInputs */

const en_roles_none = /** @type {(inputs: Roles_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No one holds a role yet. Add a person below to share the work.`)
};

const pt_roles_none = /** @type {(inputs: Roles_NoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda ninguém tem uma função. Adiciona uma pessoa abaixo para dividir o trabalho.`)
};

/**
* | output |
* | --- |
* | "No one holds a role yet. Add a person below to share the work." |
*
* @param {Roles_NoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const roles_none = /** @type {((inputs?: Roles_NoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Roles_NoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_roles_none(inputs)
	return en_roles_none(inputs)
});
export { roles_none as "roles.none" }