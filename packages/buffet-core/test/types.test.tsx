// @vitest-environment jsdom

import type { ComponentType } from "react"
import type { CartItem } from "@buffet/shared-types"
import { expectTypeOf, it } from "vitest"
import { loadRemoteApp } from "../src/loader/remote-loader"
import { useSharedState } from "../src/state/shared-state"
import type { RemoteAppConfig } from "../src/types"

const dummyConfig: RemoteAppConfig = {
  name: "dummy",
  url: "http://localhost:3001",
  scope: "dummy",
  module: "./remote.js",
}

it("types loadRemoteApp props with {} as default", () => {
  const DefaultRemote = loadRemoteApp(dummyConfig)
  expectTypeOf(DefaultRemote).toEqualTypeOf<ComponentType<{}>>()

  const TypedRemote = loadRemoteApp<{ title: string }>(dummyConfig)
  expectTypeOf(TypedRemote).toEqualTypeOf<ComponentType<{ title: string }>>()

  // @ts-expect-error missing required `title` prop
  const _missing = <TypedRemote />
  // @ts-expect-error wrong type for `title` prop
  const _wrongType = <TypedRemote title={123} />
  void _missing
  void _wrongType
})

it("infers useSharedState value type from key and rejects unknown keys", () => {
  function Check() {
    const [cart, setCart] = useSharedState("cart")
    expectTypeOf(cart).toEqualTypeOf<CartItem[] | undefined>()
    expectTypeOf(setCart).toEqualTypeOf<(value: CartItem[]) => void>()

    // @ts-expect-error unknown shared state key
    useSharedState("carts")

    // @ts-expect-error invalid value type for "cart"
    setCart([{ id: "not-a-number" }])

    return null
  }
  void Check
})
