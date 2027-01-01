import {colors} from './theme';

// A quiet map, so that the route and the car stand out.
export const mapStyle = [
  {elementType: 'geometry', stylers: [{color: colors.field}]},
  {elementType: 'labels.icon', stylers: [{visibility: 'off'}]},
  {elementType: 'labels.text.fill', stylers: [{color: colors.muted}]},
  {elementType: 'labels.text.stroke', stylers: [{color: colors.white}]},
  {featureType: 'poi', stylers: [{visibility: 'off'}]},
  {featureType: 'transit', stylers: [{visibility: 'off'}]},
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{color: colors.white}],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{color: colors.line}],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{color: colors.off}],
  },
];
