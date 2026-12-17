/**
 * Docusaurus types `*.module.css` imports but not Sass ones. A `*.module.scss` file exports its class names as a
 * map from the name written in the file to the generated one.
 */
declare module '*.module.scss' {
    const classes: { readonly [className: string]: string };

    export default classes;
}
