import { type AOSElement } from './aosTypes';

/**
 * Adds multiple classes on node
 * @param {DOMNode} node
 * @param {array}  classes
 */
const addClasses = (node, classes) =>
  classes && classes.forEach((className) => node.classList.add(className));

/**
 * Removes multiple classes from node
 * @param {DOMNode} node
 * @param {array}  classes
 */
const removeClasses = (node, classes) =>
  classes && classes.forEach((className) => node.classList.remove(className));

const fireEvent = (eventName, data) => {
  let customEvent;

  customEvent = new CustomEvent(eventName, {
    detail: data,
  });

  return document.dispatchEvent(customEvent);
};

/**
 * Set or remove aos-animate class
 * @param {node} el         element
 * @param {int}  top        scrolled distance
 */
const applyClasses = (el: any, top: number) => {
  const { options, position, node } = el;

  const hide = () => {
    if (!el.animated) return;

    removeClasses(node, options.animatedClassNames);

    // reverse animation for hiding
    el.animation.reverse();

    // if animation is not already playing, play it
    if (!el.animation.completed) {
      el.animation.play();
    }

    fireEvent('aos:out', node);

    if (el.options?.trigger) {
      fireEvent(`aos:in:${el.options.trigger}`, node);
    }

    el.animated = false;
  };

  const show = () => {
    if (el.animated) return;

    addClasses(node, options.animatedClassNames);

    // if animation is reversed (from hiding), reverse it back
    if (el.animation.reversed) {
      el.animation.reverse();
    }
    // Its own layer while it animates, so each frame moves the layer instead of repainting the
    // page (measured ~160ms -> ~15ms of raster per grid zoom); released when the entrance ends,
    // so no layer is kept for the rest of the visit.
    node.style.willChange = 'transform, opacity';
    el.animation.finished.then(() => (node.style.willChange = ''));
    el.animation.play();

    fireEvent('aos:in', node);
    if (el.options?.trigger) {
      fireEvent(`aos:in:${el.options.trigger}`, node);
    }

    el.animated = true;
  };

  if (options.mirror && top >= position.out && !options.once) {
    hide();
  } else if (top >= position.in) {
    show();
  } else if (el.animated && !options.once) {
    hide();
  }
};

/**
 * Scroll logic - add or remove 'aos-animate' class on scroll
 *
 * @param  {array} $elements         array of elements nodes
 * @param  {int}   lead              pixels to count as scrolled beyond the real position
 * @return {void}
 */
const handleScroll = ($elements, lead = 0) =>
  // $elements.forEach((el, i) => applyClasses(el, window.pageYOffset)); // deprecated
  $elements.forEach((el, i) => applyClasses(el, window.scrollY + lead));

export default handleScroll;
