# Preparação local do Brand Kit

`prepare.py` lê a identidade fornecida, extrai cores HEX de PDFs textuais e documentos de referência e inventaria logos e fontes em um ZIP. Também aceita logo e fontes avulsos. A saída traz uma prancha HTML preliminar e um JSON de revisão com a origem das cores e dos ativos.

```powershell
python packages/brand/prepare.py --empresa "Nome da empresa" --manual "caminho/paleta.pdf" --logo "caminho/logo.svg" --papel "bg=#FFFFFF" --saida "runs/fase-3/empresa"
```

PDF exige PyMuPDF, declarado em `requirements.txt`. Para uma identidade derivada de HTML ou CSS, use `--inferir`; as cores ficam marcadas como observadas e passam por aprovação. Um PDF escaneado sem camada de texto precisa de conferência ou de uma fonte de paleta separada.

A prancha é um ponto de partida. Se houver várias versões de logo, a extração deixa a principal em aberto. Papéis de cor e fontes ausentes aparecem na lista de revisão.
