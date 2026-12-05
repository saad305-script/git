/// <reference types="vite/client" />

declare module '*?scene' {
  const scene: any;
  export default scene;
}

declare type Callback = (...args: any[]) => void;
