// FulbiManager – 15 hairstyles in SVG
// Canvas: 280x280. Designed for the supplied base head coordinates.
// Usage:
//   import { topDetallados, pelosAtras } from './peinados.js';
//   const back = pelosAtras.wolfCut?.(colors.hair) ?? '';
//   const front = topDetallados.wolfCut(components, colors);
// Render `back` BEFORE the head/face, and `front` AFTER the head/face.
//
// Hair color is always taken from colors.hair. Shadows/highlights use
// translucent black/white so the styles work with every hair color.

import { escape } from '@dicebear/core';

const hairColor = (colors) => escape.xml(String(colors?.hair ?? '#38231f'));
const skinColor = (colors) => escape.xml(String(colors?.skin ?? '#d9a078'));
const shade = (d, opacity = 0.20) =>
  `<path d="${d}" fill="#000" fill-opacity="${opacity}"/>`;
const shine = (d, opacity = 0.16, width = 3) =>
  `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`;
const lock = (d, opacity = 0.12) =>
  `<path d="${d}" fill="#fff" fill-opacity="${opacity}"/>`;
const circle = (cx, cy, r, fill, opacity = 1) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" fill-opacity="${opacity}"/>`;

export const topDetallados = {
  sideSwept: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M78 119C69 98 69 67 84 46C99 25 126 19 151 25C177 31 193 50 193 76C193 91 188 108 184 119C179 101 174 88 162 79C145 68 128 73 112 84C98 94 88 107 78 119Z"/>
      <path d="M80 91C78 63 96 35 126 29C105 44 102 62 111 75C99 79 89 86 80 91Z"/>
      <path d="M83 103C100 72 129 56 159 57C139 65 119 80 105 101C96 112 87 120 78 124Z"/>
      <path d="M103 57C125 35 155 34 176 49C153 43 132 48 115 65Z"/>
      <path d="M132 75C151 61 172 64 184 81C165 72 151 75 138 88Z"/>
    </g>` + shade('M80 101C99 70 129 54 159 57C139 68 116 91 99 111Z', .22) +
      shine('M103 48C124 31 151 30 170 42', .20) +
      shine('M91 78C108 59 129 49 149 48', .13);
  },

  buzzCut: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M79 91C77 63 91 43 112 36C129 30 154 30 171 37C191 46 195 66 188 92C180 79 169 73 153 71C129 67 103 71 88 83Z"/>
      <path d="M83 76C87 50 108 36 133 35C112 43 99 55 96 75Z"/>
      <path d="M104 40C126 31 154 32 172 42C151 37 130 38 112 47Z"/>
    </g>` + shade('M83 79C107 65 159 64 187 81L188 92C162 74 112 74 83 91Z', .17) +
      shine('M104 45C124 36 150 36 168 43', .14, 2);
  },

  wolfCut: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M78 117C69 92 70 61 91 40C108 22 132 20 153 27C180 35 194 59 190 91L184 124C176 112 169 101 165 88C154 101 145 108 132 113C119 104 106 96 94 90C91 104 87 114 78 117Z"/>
      <path d="M82 93C76 118 81 142 69 160C85 151 94 137 97 116Z"/>
      <path d="M101 104C100 131 94 149 86 165C105 153 115 136 115 115Z"/>
      <path d="M164 91C166 121 174 144 188 158C186 132 185 111 180 94Z"/>
      <path d="M145 108C146 133 155 153 169 165C165 140 161 122 157 104Z"/>
      <path d="M91 64C111 33 148 28 171 49C148 39 120 45 101 73Z"/>
    </g>` + shade('M94 91C116 68 145 63 169 77C149 76 128 89 111 108Z', .22) +
      shine('M104 48C124 32 149 33 166 44', .17) +
      shine('M82 125C82 139 77 148 72 153', .13, 2);
  },

  bowlCut: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M78 108C72 76 78 49 99 34C117 21 150 21 170 33C193 47 197 76 188 110C172 94 157 89 133 89C109 89 94 96 78 108Z"/>
      <path d="M78 94C92 85 111 81 133 81C156 81 175 85 190 95L188 112C172 101 154 97 133 97C111 97 94 102 78 114Z"/>
      <path d="M80 95C76 107 76 119 82 130C88 121 91 110 91 98Z"/>
      <path d="M185 95C190 108 190 120 184 130C178 119 176 108 176 98Z"/>
    </g>` + shade('M79 98C105 80 160 80 188 98L188 111C159 94 106 94 79 111Z', .22) +
      shine('M105 39C122 29 148 28 166 37', .16);
  },

  cornrows: (_components, colors) => {
    const h = hairColor(colors);
    const rows = [
      'M88 79C99 54 120 43 143 42',
      'M96 87C109 59 134 47 158 48',
      'M106 94C119 68 145 57 171 58',
      'M117 99C132 77 155 68 181 69',
      'M129 101C145 85 165 78 187 80'
    ];
    return `<g fill="${h}">
      <path d="M81 105C77 78 86 48 111 34C133 22 163 29 181 48C194 63 194 86 186 106C177 88 162 77 143 73C120 68 98 81 81 105Z"/>
      ${rows.map((d) => `<path d="${d}" fill="none" stroke="${h}" stroke-width="8" stroke-linecap="round"/>`).join('')}
      ${rows.map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="2" stroke-linecap="round"/>`).join('')}
    </g>` + shade('M83 91C105 60 142 49 178 68C157 62 124 73 95 103Z', .20);
  },

  middlePart: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M77 111C71 82 77 52 98 35C114 22 130 24 133 43C137 24 153 22 169 35C190 52 196 82 189 111C178 96 167 85 151 78C142 74 137 68 133 58C129 68 124 74 115 78C99 85 88 96 77 111Z"/>
      <path d="M132 43C129 66 120 83 105 99C96 108 87 115 78 119C79 99 86 82 100 69C111 59 122 51 132 43Z"/>
      <path d="M134 43C137 66 146 83 161 99C170 108 179 115 188 119C187 99 180 82 166 69C155 59 144 51 134 43Z"/>
    </g>` + shade('M132 48C127 74 111 93 88 111C105 89 117 70 132 48Z', .18) +
      shade('M134 48C139 74 155 93 178 111C161 89 149 70 134 48Z', .18) +
      shine('M93 58C104 41 116 34 126 35', .16) +
      shine('M173 58C162 41 150 34 140 35', .16);
  },

  messyHair: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M77 111L72 83L87 77L82 55L104 61L112 36L131 49L150 29L159 51L184 47L180 69L197 81L187 111C169 92 153 84 133 82C110 82 93 94 77 111Z"/>
      <path d="M83 76L91 48L111 57L125 31L137 55L160 37L164 62L187 61L176 83C151 70 112 72 83 94Z"/>
      <path d="M94 68C112 44 139 40 160 50C139 48 119 58 104 79Z"/>
      <path d="M125 78C146 56 168 60 185 77C165 70 148 74 132 90Z"/>
    </g>` + shade('M83 90C110 65 151 63 184 82C157 75 120 84 94 105Z', .22) +
      shine('M101 55C119 39 140 38 155 44', .17) +
      shine('M91 78C105 66 116 61 127 59', .12);
  },

  fauxHawk: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M82 112C77 91 80 77 91 69C98 61 105 58 108 45C112 32 122 18 133 8C144 19 153 34 157 47C162 61 170 64 177 71C188 83 190 97 184 113C171 94 157 86 133 85C109 85 95 96 82 112Z"/>
      <path d="M108 73C111 51 119 31 133 13C133 40 129 62 121 83Z"/>
      <path d="M135 14C148 36 155 57 158 79C146 67 139 43 135 14Z"/>
    </g>` + shade('M91 91C111 75 153 73 177 91C151 82 113 85 91 104Z', .23) +
      shine('M119 46C123 29 129 18 133 14', .19) +
      shine('M142 42C149 56 153 65 154 72', .12);
  },

  curlyHair: (_components, colors) => {
    const h = hairColor(colors);
    const curls = [[88,67,13],[105,49,14],[124,42,14],[145,42,14],[165,51,14],[180,69,13],[92,88,13],[111,70,14],[132,65,15],[154,70,14],[174,89,12]];
    return `<g fill="${h}">
      <path d="M78 111C73 82 80 51 102 36C122 22 151 25 172 39C192 53 196 83 187 112C168 92 151 84 132 84C111 84 94 94 78 111Z"/>
      ${curls.map(([x,y,r]) => circle(x,y,r,h)).join('')}
      ${curls.map(([x,y,r]) => circle(x-3,y-4,r*.48,'#fff',.10)).join('')}
    </g>` + shade('M84 93C104 70 159 66 183 94C157 80 109 82 84 107Z', .18);
  },

  permHair: (_components, colors) => {
    const h = hairColor(colors);
    const curls = [[81,85,12],[91,62,14],[109,45,15],[130,38,15],[151,41,15],[171,54,15],[185,78,13],[88,105,12],[178,105,12]];
    return `<g fill="${h}">
      <path d="M77 111C69 80 79 46 104 31C128 17 161 24 181 46C198 66 196 96 185 118C176 100 164 91 149 85C130 77 108 83 94 98Z"/>
      ${curls.map(([x,y,r]) => circle(x,y,r,h)).join('')}
      <path d="M84 93C90 116 85 128 77 135C75 119 76 104 84 93Z"/>
      <path d="M183 91C190 112 190 126 183 137C176 120 176 105 183 91Z"/>
    </g>` + shade('M87 91C111 61 152 60 181 88C153 76 118 79 94 108Z', .20) +
      shine('M105 42C124 27 147 28 162 37', .14);
  },

  mullet: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M78 111C70 82 77 50 100 34C119 20 150 23 171 39C192 56 195 84 187 111C175 95 162 86 145 82C123 77 99 88 78 111Z"/>
      <path d="M80 91C76 119 81 151 72 176C90 163 101 141 101 111Z"/>
      <path d="M94 99C91 130 98 159 91 183C108 167 116 140 112 112Z"/>
      <path d="M173 94C177 125 170 158 181 180C193 157 193 127 185 104Z"/>
      <path d="M159 99C163 132 157 158 166 178C176 155 176 128 169 105Z"/>
    </g>` + shade('M88 91C111 69 151 66 179 91C151 79 119 83 96 107Z', .22) +
      shine('M105 47C126 31 152 34 169 47', .16);
  },

  undercut: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M77 111C70 89 74 66 85 54C94 43 105 40 117 39C137 24 164 29 180 43C195 57 196 83 187 109C174 90 160 81 141 78C117 73 96 87 77 111Z"/>
      <path d="M88 79C105 49 136 37 164 43C145 44 124 56 111 74Z"/>
      <path d="M100 65C121 37 157 34 178 54C157 46 133 50 115 72Z"/>
      <path d="M80 104C78 118 80 128 85 137C91 126 92 112 89 99Z"/>
      <path d="M181 102C180 116 182 128 187 136C192 124 192 111 188 98Z"/>
    </g>` + shade('M88 91C111 67 153 61 183 88C155 75 120 82 96 106Z', .22) +
      shine('M111 49C132 35 157 37 173 48', .18);
  },

  balding: (_components, colors) => {
    const h = hairColor(colors);
    const skin = skinColor(colors);
    return `<g fill="${h}">
      <path d="M78 111C72 86 75 63 89 48C99 37 111 35 119 40C105 48 98 61 96 78C89 88 84 100 82 114Z"/>
      <path d="M188 111C194 86 191 63 177 48C167 37 155 35 147 40C161 48 168 61 170 78C177 88 182 100 184 114Z"/>
      <path d="M82 91C85 67 101 52 116 49C103 61 99 75 98 88Z"/>
      <path d="M184 91C181 67 165 52 150 49C163 61 167 75 168 88Z"/>
    </g>` + shade('M86 91C91 67 108 53 120 51C105 65 101 80 99 94Z', .16) +
      shine('M86 69C93 54 103 47 112 45', .13, 2);
  },

  dreads: (_components, colors) => {
    const h = hairColor(colors);
    const locks = [
      'M87 51C78 62 81 79 88 91L91 119C83 115 78 103 79 89C72 71 76 55 87 51Z',
      'M103 36C94 47 99 67 105 82L106 116C97 105 93 89 96 73C91 54 94 40 103 36Z',
      'M121 29C112 43 118 60 122 78L121 111C113 97 110 79 114 61C111 45 115 33 121 29Z',
      'M140 29C150 42 146 60 143 78L145 111C153 97 155 78 150 61C153 45 147 33 140 29Z',
      'M159 36C169 47 164 67 159 82L160 116C169 105 173 89 169 73C174 54 169 40 159 36Z',
      'M176 51C187 62 184 79 177 91L174 119C182 115 187 103 186 89C193 71 187 55 176 51Z'
    ];
    return `<g fill="${h}">
      <path d="M78 105C74 75 82 45 105 31C127 17 157 22 177 40C194 56 195 83 187 108C168 88 151 79 132 79C110 79 94 89 78 105Z"/>
      ${locks.map(d => `<path d="${d}"/>`).join('')}
    </g>` + locks.map(d => shade(d, .14)).join('') +
      shine('M103 42C119 27 147 27 164 39', .14);
  },

  shaggy: (_components, colors) => {
    const h = hairColor(colors);
    return `<g fill="${h}">
      <path d="M78 112C69 87 74 57 94 39C112 23 138 21 159 30C183 40 196 64 190 94L184 117C175 106 168 95 164 83L153 102L145 86L133 105L120 87L108 105L97 91L88 119Z"/>
      <path d="M82 91C78 118 82 145 72 160C88 151 97 133 97 111Z"/>
      <path d="M100 101C97 127 102 148 94 165C110 151 117 131 113 108Z"/>
      <path d="M164 99C168 126 163 149 174 165C187 147 188 126 181 105Z"/>
      <path d="M181 91C190 117 190 143 199 155C202 131 196 107 188 91Z"/>
    </g>` + shade('M88 91C111 65 153 62 181 88C157 78 122 82 96 108Z', .22) +
      shine('M103 48C122 30 148 29 167 42', .16) +
      shine('M81 126C82 140 78 149 74 154', .12, 2);
  }
};

// Back-of-head hair. Render these BEFORE the face/head so the face covers
// the inner edge of each shape. The argument may be '#hex' or 'hex'.
const backColor = (color) => escape.xml(String(color ?? '#38231f').replace(/^#/, '#'));

export const pelosAtras = {
  wolfCut: (color) => {
    const h = backColor(color);
    return `<g fill="${h}">
      <path d="M82 83C73 109 80 145 68 177C84 168 98 148 102 119Z"/>
      <path d="M100 96C94 128 102 159 88 188C108 171 119 145 115 112Z"/>
      <path d="M164 96C169 128 161 159 176 188C156 171 147 145 151 112Z"/>
      <path d="M182 83C191 109 184 145 196 177C180 168 166 148 162 119Z"/>
    </g>
    <path d="M82 116C83 142 77 159 71 169M99 127C101 151 95 169 91 178M181 116C180 142 186 159 192 169" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="4" stroke-linecap="round"/>`;
  },

  mullet: (color) => {
    const h = backColor(color);
    return `<g fill="${h}">
      <path d="M80 80C72 111 82 151 70 190C88 177 103 151 103 111Z"/>
      <path d="M98 91C94 126 103 161 91 198C111 178 120 149 114 111Z"/>
      <path d="M166 91C172 126 161 161 174 198C154 178 145 149 151 111Z"/>
      <path d="M184 80C192 111 182 151 194 190C176 177 161 151 161 111Z"/>
    </g>` + shade('M82 130C83 158 76 177 73 184M181 130C180 158 187 177 190 184', .18);
  },

  shaggy: (color) => {
    const h = backColor(color);
    return `<g fill="${h}">
      <path d="M80 84C72 111 82 145 69 177C85 167 98 146 101 116Z"/>
      <path d="M98 94C93 124 99 155 87 185C105 169 115 143 113 111Z"/>
      <path d="M166 94C171 124 165 155 177 185C159 169 149 143 151 111Z"/>
      <path d="M184 84C192 111 182 145 195 177C179 167 166 146 163 116Z"/>
    </g>` + shade('M86 128C85 148 79 163 73 172M176 128C177 148 183 163 189 172', .16);
  },

  dreads: (color) => {
    const h = backColor(color);
    const locks = [
      'M83 72C74 91 80 119 76 148C72 166 77 179 85 183C94 168 91 151 91 132C96 107 93 85 83 72Z',
      'M101 66C92 87 100 111 96 140C93 163 99 180 108 188C116 171 110 151 111 130C117 101 112 78 101 66Z',
      'M122 62C113 84 121 109 117 140C115 164 121 182 130 190C138 171 132 149 134 127C139 97 133 74 122 62Z',
      'M145 62C156 84 148 109 152 140C154 164 148 182 139 190C131 171 137 149 135 127C130 97 136 74 145 62Z',
      'M166 66C175 87 167 111 171 140C174 163 168 180 159 188C151 171 157 151 156 130C150 101 155 78 166 66Z',
      'M184 72C193 91 187 119 191 148C195 166 190 179 182 183C173 168 176 151 176 132C171 107 174 85 184 72Z'
    ];
    return `<g fill="${h}">${locks.map(d => `<path d="${d}"/>`).join('')}</g>` +
      locks.map(d => shade(d, .15)).join('');
  },

  permHair: (color) => {
    const h = backColor(color);
    return `<g fill="${h}">
      <path d="M82 79C69 101 77 132 68 158C80 164 93 149 96 127L98 91Z"/>
      <path d="M100 89C88 113 99 146 88 169C103 176 115 155 116 132L115 96Z"/>
      <path d="M164 89C177 113 166 146 177 169C162 176 150 155 149 132L150 96Z"/>
      <path d="M182 79C195 101 187 132 196 158C184 164 171 149 168 127L166 91Z"/>
      ${circle(80,112,10,h)}${circle(91,145,9,h)}${circle(189,112,10,h)}${circle(178,145,9,h)}
    </g>` + shade('M82 130C83 145 77 154 72 158M182 130C181 145 187 154 192 158', .16);
  }
};