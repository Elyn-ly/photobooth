const CONFIG = {
  layouts: {
    "4cut": {
      id: "4cut",
      name: "4 cut",
      subtitle: "Classic photo strip",
      shots: 4,
      width: 600,
      height: 1600,
      slots: [
        { x: 75, y: 145,  w: 434, h: 233 },
        { x: 75, y: 405, w: 426, h: 250 },
        { x: 75, y: 660, w: 426, h: 250 },
        { x: 75, y: 920, w: 426, h: 250 }
      ]
    },
    "2x2": {
      id: "2x2",
      name: "2 x 2",
      subtitle: "Four on a card",
      shots: 4,
      width: 900,
      height: 750,
      slots: [
        { x: 45,  y: 50,  w: 390, h: 290 },
        { x: 465, y: 50,  w: 390, h: 290 },
        { x: 45,  y: 370, w: 390, h: 290 },
        { x: 465, y: 370, w: 390, h: 290 }
      ]
    },
    "2cut": {
      id: "2cut",
      name: "2 cut",
      subtitle: "Two large photos",
      shots: 2,
      width: 600,
      height: 950,
      slots: [
        { x: 45, y: 60,  w: 510, h: 370 },
        { x: 45, y: 460, w: 510, h: 370 }
      ]
    },
    "polaroid": {
      id: "polaroid",
      name: "Polaroid",
      subtitle: "One photo",
      shots: 1,
      width: 600,
      height: 720,
      slots: [
        { x: 55, y: 110, w: 480, h: 480 }
      ]
    }
  },


  frames: [
    {
      id: "mi-marco-1",
      name: "Option 1",
      layout: "4cut",
      bgColor: "#ffd6e0",
      textColor: "#b83358",
      footerText: "Feliz Navidad 2026",
      image: "marcos/marco1.png" 
    },
    {
      id: "mi-marco-2",
      name: "Option 2",
      layout: "4cut",
      bgColor: "#1d2d50",
      textColor: "#ffffff",
      footerText: "Ho Ho Ho",
      image: "marcos/marco4.png" 
    },
    {
      id: "mi-marco-3",
      name: "Option 3",
      layout: "4cut",
      bgColor: "#cfe8ff",
      textColor: "#2b5876",
      footerText: "Let It Snow",
      image: "marcos/marco5.png"
    },
    {
      id: "mi-marco-polaroid",
      name: "Polaroid",
      layout: "polaroid",
      bgColor: "#fff0f3",
      textColor: "#c9184a",
      footerText: "Best Friends",
      image: "marcos/polaroid.png"
    },
    {
      id: "mi-marco-2x2",
      name: "2x2 Photo Grid",
      layout: "2x2",
      bgColor: "#e6f4ea",
      textColor: "#1e6f50",
      footerText: "Merry & Bright",
      image: "marcos/marco6.png"
    },
     {
      id: "mi-marco-2x2-2",
      name: "2x2 Photo Grid",
      layout: "2x2",
      bgColor: "#e6f4ea",
      textColor: "#1e6f50",
      footerText: "Merry & Bright",
      image: "marcos/marco7.png"
    },
    {
      id: "mi-marco-2cut",
      name: "Double Classic",
      layout: "2cut",
      bgColor: "#f3e8ff",
      textColor: "#6b21a8",
      footerText: "Xmas Memories",
      image: "marcos/marco8.png"
    },
    {
      id: "mi-marco-2cut-2",
      name: "Double Classic",
      layout: "2cut",
      bgColor: "#f3e8ff",
      textColor: "#6b21a8",
      footerText: "Xmas Memories",
      image: "marcos/marco9.png"
    }
  ],

  // 3. STICKERS 
  stickers: [
    { type: "image", src: "stickers/reno.png" },
    { type: "image", src: "stickers/galleta.png" },
    { type: "image", src: "stickers/gorro.png" },
    { type: "image", src: "stickers/caramelo.png" },
    { type: "image", src: "stickers/taza.png" },
    { type: "image", src: "stickers/miffy.png" },
    { type: "image", src: "stickers/panda.png" },
    { type: "image", src: "stickers/oso.png" },
    { type: "image", src: "stickers/hearth.png" },
    { type: "image", src: "stickers/regalo.png" },
    { type: "image", src: "stickers/mcookie.png" },
    { type: "image", src: "stickers/mwinter.png" },
    { type: "image", src: "stickers/mtree.png" },
    { type: "image", src: "stickers/m2.png" },
    { type: "image", src: "stickers/m3.png" }
  ]
};
