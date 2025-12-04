const { src, dest, watch, series, parallel } = require('gulp');
const sass = require('gulp-sass')(require('sass'));
const sourcemaps = require('gulp-sourcemaps');
const postcss = require('gulp-postcss');
const autoprefixer = require('autoprefixer');
const cleanCSS = require('gulp-clean-css');
const cssbeautify = require('gulp-cssbeautify');
const rename = require('gulp-rename');
const browserSync = require('browser-sync').create();

const paths = {
    scss: 'src/scss/**/*.scss',
    html: 'src/**/*.html',
    js: 'src/js/**/*.js',
    dist: 'dist',
    cssDest: 'dist/css'
};

// SCSS → CSS
function styles() {
    return src(paths.scss)
        .pipe(sourcemaps.init())
        .pipe(sass().on('error', sass.logError))
        .pipe(postcss([autoprefixer()]))
        .pipe(cssbeautify())
        .pipe(sourcemaps.write('.'))
        .pipe(dest(paths.cssDest))
        .pipe(cleanCSS())
        .pipe(rename({ suffix: '.min' }))
        .pipe(dest(paths.cssDest))
        .pipe(browserSync.stream());
}

// JS
function scripts() {
    return src(paths.js)
        .pipe(dest('dist/js'))
        .pipe(browserSync.stream());
}

// HTML
function html() {
    return src(paths.html)
        .pipe(dest(paths.dist))
        .pipe(browserSync.stream());
}

// My local server
function serve() {
    browserSync.init({
        server: { baseDir: paths.dist },
        open: false
    });
    watch(paths.scss, styles);
    watch(paths.html, html);
    watch(paths.js, scripts);
}

// Build project
const build = series(parallel(styles, html, scripts));

exports.styles = styles;
exports.html = html;
exports.scripts = scripts;
exports.build = build;
exports.serve = serve;
exports.default = series(build, serve);

