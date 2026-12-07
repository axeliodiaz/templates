const { computed } = require('vue')

function stripMotionSetup(source) {
  return source
    .replace(/^import .*margin-example-motion[^\n]*\n/gm, '')
    .replace(/useMarginExampleMotion\(root\)\n/g, '')
    .replace(/const \{ replay \} = useMarginExampleMotion\(root\)\n/g, '')
}

module.exports = {
  stripMotionSetup,
  mountMarginExampleMotion: () => () => {},
  useMarginExampleMotion: () => ({ replay: () => {} }),
  useMgTweenedNumber: (source, format = (n) => String(Math.round(n))) =>
    computed(() => format(source.value ?? source)),
  reducedNow: () => false,
  tweenNumber: () => undefined,
  EASE_OUT: [0.16, 1, 0.3, 1],
  EASE_OUT_CUBIC: [0.33, 1, 0.68, 1],
}