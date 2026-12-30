#!/bin/bash
# Monta la tienda entera: datos, motor y remate. Con «--publicar» mete el rastreador.
set -e
cd C:/Users/josug/workspace/demos/biorki/_src
node preparar.mjs | head -1
node ../../_tiendas-dic16/build.mjs biorki
node rematar.mjs "$@"
