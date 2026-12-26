const http = require('http'), fs = require('fs'), path = require('path');
const KEY = process.env.GROQ_API_KEY;
const PASSWORD = process.env.APP_PASSWORD;
const ICONS = {
  '/icon.png': Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAIAAADdvvtQAAArnElEQVR42u19aZRdV3Xmt8+5wxtrHiWV5lmyJMvybGMxmNGmjYGAIXRghUAWQzqBdjpZhE7SJN0kxJCBNJBOE9IQsHEYDDYBG5AHWbJl2ZYHyZqtUpVU8/jGO5yz+8d9VZ5d95XqVb0n32/VHy1VnffuOd/d+9v77LMPECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFCGFA0BcE8EE1PhQARwC+ZHAYIrAEu/Zt1NHH0Gn1qIoKYogWY1axIJwACCAQw8/O4FRHovDQypfVm9l/0X5bdbMWaWTNA7UuuM620fhnjwkLQUN+vnUI/kdDaz2dPvOQjJEpseq2Qic5/2pB4EWmIZCze0dzxJgAdXTeaVjqZ3hBPdmgNEEwT9Mqz4nvQDAK01mNDuwE1eObnnjuQGT+SmTjoe5kX8lUwq/ObSXT+Eke+0DdRqm5d25K31TdtSdVdmK5fY8USJUkDaIVpk8PsgwMBxC+ZKyZhTE+aYQYfBBLwHDjFoZH+e5ziSN/p28eG9kx/dGCWzlcm0XlpcqY9iJB2Y8vFHUve1br4HfHkCjtugUt00dqfngEqCeeywFMimsEgYZCAYQCAUshnjk+MPtHf85Ph/l8V82emvpkB6PNMetN5RBwx9aIDQEvnG9uXvKNt0VvT9RuEAe1DabAOzIAgorl+9ueLcSENIQRAcPLjw/339Z2+faDnDt/PPo/iKiJQVVFHBCrHtBq7Vv1WR9f1LR1vEBJKQfkMqMqQ5lXopDkwgUJKA0JgYvTE4Nm7Th35enbimWnXdh7QiM4bq5Nu2Lxq482ti65NpjuZ4bkM6CkRvYBgZg1maRiGCadYnBh95OShv+s7/cMgsVTr1ohqmDwkA6uTbrhg5YbfW7LyQ6Zl+z60UtMiuorAmlmTMAwDIIwM7Dtx8It9p3809VW5RrUR1SZ3SsY/Wbd+zeY/XLziQ6ZleC6Y1VSyp2rBzAywYUoijAw8dOLQV/q6vx9I7FqM1GqNQIE/Ym0Y6aVrPrJu61/YibTngNmfSuLVBgJ7Y5hCCHQf/bfjB7+YGX+6FoUR1ZThMQKftXjFBzZs/8tU3XLfg1Y+CaNG3XCQbrBs6bnu6WP/99Bjf6j8bG2ZIqoZ8gjJ2o8lujZe9MWuVR/QGsrzScjzIJBk9okM08Lk2MmnHv7dob57asgUyZrgDsBgvXjFB3dcc1tr5xWeq1nz+cGe6QdUnrYTzV2rP2RaTSMD92vtBonHiEDnrpe1lMl12/58y2VfkTLte4pIEs0xdQggMAFBTkngZX6Cz5zKJtEcPygJrbXWur3r8saWqybGnnQKZ4IALXJh5yR6kul1Wy7/eufSncWcj7mjTokxzExEgAfyCQAYcF7hEwzA4NLf2swACAxAg3juZlJrz7JNz8k9vucjfd23EwkGUK1BPlU5e5rbr7n0TXcZRtJzPSHMcx9WgAnMIB/kCPiAwVCEVuU2+RlFIqXdSwovrtNgELF/ymo/ZrXarB0yT5t1ABQBQIxhMCRrJmLQuVsMZkUkrRiOHPjyoUc/G7i56kwUUZWShwSzWrf1C6s3f5ZEXCt1jolBAgtmTaJI8AkSqFfOemegUY1fXDhdpzKLVLbdGwVJQEM7L7usIBNkAtol67DdCWBvfM24jD9pLx2TyZyAwbAZJjSD9LnOLTNr05KDZ+557IEPOcWB6pTV1UcgEgTB7G/YfsuGCz/jFJkZ5+K2BJiAIlGREGesdAeWuSNXFY5uKfakVR7sloQgSUxxVL3C7gcxi5IiYWgvcDgA5WSy12zam1hzyF58wuockaYAkpoFWEPwOZHIt2PG2PChvXe/0Sn2TycyIgK9YjwSGOqNF92ybttnnIJHZMzuSxIgwBpUEPCBle7kztzBywrH17j9pF0AIJNJaBJUUjMlQRNqXYFA9DCIAAEF9sEaJAaNxkfiK/Yk1u6Lr/AJcQ0T+lxEUiCJJkaf2XvPG51CHwmDtR8R6BXZY8fat1/97bbF13ru7N2WAPuggoBkXFLofkfm0W3FnqQ/AWGCTA0BgKDn6uEDPjGIwIJ9sAcyDtuLdic23JXeOiqtGMNmnrU8Yq0MSxZzPU89cnNf921V5cuqh0CCiOxYx2XX3t3YstEp+kTG7KgDICOoRTmbit03ZA5sK5wAawhLkXyeD6pYVhCkQQJM7IJVv9ny47qL9sdXPms22wyTtZpVdQCzkoYkwv57bzrbfWv1+DKqFutDktm/7E27OpfuLBZcIazZyeSsFACuzp34xOjdbd4oQCxsBs2hvQnrekBMJLUH9j1h/rju4m83XDkprLRmAajyZ55ZC0Ek6Nc/WpfLHK0SX0bVQR/JrDZuv2XNls94zmz2tiRrR4icwBX5nvdN7NleOAkITSZQcZMzs0EikqyhnQGz+cd1F/2o7mKHUKf1LPQ1s5KSMuMH99xzrVscqIbYnqqAPSazt2H7Leu3fcYplq17CBCsx6Xo8jI3Tu67cfJRsKdFrCxRPC8GSQj2oN2nEmv+rf6yhxLLExomuFxTxKxMS06MBnHZAEALu91BC80eg9lfc8GfXXDpnxZzHpWZKhRgBcoKvD176KOju5q9EZZJBomq3EIqWSNVBNFP0pd8s+maSWHUae2jPFXE2jdjxvjwMw/cdSGzN1VjtDCQC8oeyaya2nZuu/IbyuNyI3YJnRfCZu+jY7s/PnJ3gn0l40GiGVWJUmaBDE3GhsLxzW7fCau9x0zHmct6cCLhe36qrp1Eaujsz0mYC7jRIReOPYJZJ5Irrn77bhIx1qKsbKEBnSWxzBv73NBP3pB5VBlJghC1UEMT0EjJeIc7fG3+mUGj6ajVYoDFVG4p5Owp3+voutJximOD9y/gvr1cMP6QMIzE9mtuT9WvUb4OX/pOgIQekeLSQs8t/d9Z5I/4MmGwrq3CDgHWZJrQV2cOpKEfSKwQIANcJodUS+eVIwO7C7lnF2rfXi4QfUxmf+2WL6zc8EGn6IvQYVewX54V4mNjuz898gubtSZLzuHLF6QDBUPgxT/BCcTgF+bGFDGDWFgbC6e2Fs88Hl85Liy7DA4RM0zTbmrb2XP8m8z+XGzj1gKBSBjMfuey92+74itOoYw9dgIAnRHi90bu/Y2xe4UwQXPhtgSXanw0wTWgCa5E3kBRvuDHEwDgSzDB0IErOscoJPhYReYir/+SQveDyfWT5XCIiHzfT6aak3Vbz5z6zoIYIZp32yMAWHbLNdcdsOPtSiGk8yKAoCeF+P2RXTdM7PZFUp5jbjDgjS9QkKVmQHUeOvIoSCzOY/04PFF6pwPGjNp4shmWQs5EXwIAFCGmYKkS+c5h7RSk1IVeq+2/dtw0IpMJzSq0nWP2LdvYf99v95785vxnqOefQJJZXXjV95etea/rlJH1IXBG0H8Z2fWuiQeUTMlZxx0ECIZPKBrQQIOL9eNYNYmN46h3sSwDT8DSiKsXE0IR8gYkY9JEbxJ9CRxswrE69CbhE2IatgJj1qzWJIQq9FjtN3d8YEQm4syhC0I0CXju6P137ijkTs9zZojmnz2dS997yRu/7zll7HYJ6KwQvzdy7w0T9/siZcxuggLqOBJ5Aw0ONo/h4iFsG0FnHoaGIigBR5TacryUB8GfB6bLViUXNmbhcAP2teJAM3pSMDQSfrCms7JDQupCj9Vxc8f7x2XCYoTkELOybNl78qeP3n8jwPO51Urz+EkEEtJI7nznsXiiVSkO6bwM6CEhPjW256bRe3yZniV7JMORKEisyODKAVwxgDUTIMARcKdcGCGUDmWAp6pfDY2YgmSMxLCnHQ+3YX8LGEj6z/1a+RzqtTs/3vlbTEJy2NietW/HjT133zDQe8d8bpPNn4gmYTCrpWs+vnTNe3xXkZDh1p2zQlxW7Pn0yH+wsOQs1kQymJCx0JnHB47j44dxZT9SPgoGHAmm54IsCv3SEZ4T0a5EUcJW2DyGq/uxYQKTFk6noAmWLvcVFWAl7AZvNM28O74iVkZQxgQkUmtOH/8/UzQ/jwgUpA2T6bU7XvddsIlwp0gFOC9pmTd5S/+3TdZEgso1r5KRMWFofOQoPvkMtg9DE/Im9PN4MxeZQWhC0YAvsCyDnX3YNI5TaZxOwVIlBpfDIZ+sDYVjEMn7E0vSrMM4MiKhtUo3LPFcZ2zogXmLyOaNQBLQGy/6cmvnpb6vw2jnQApa7H9+6I5F/giTVV7ELhiaMGnh2jP4g6dxVT9YIG8ESzT3rpumhnUlfIFlWVzVj9YiDjYhZyKuylJFBNbC2lA8fcJeesqsD2mHiIg16psv6jn+z8rPz48+mR8CCUCn0mu3XP6PSlHIQ+wG9IQQvzu2Z2dmvxLJ8rKFkpE3YGn852P42GGkPeTMSlHnZR1cUcJg7BjCmkk8W4czScRUeDsUnDsztbvFPfOL1AU+CRFKsBKziiWSrpMfHbx3fvY35LyZnw0X3dLcfpEKZ34k63Eprsse/p2R/1BGqmz25AwszuHmp/C2XoxbUAKS5zXiDMKDrIWuHK7pw2AcJ+tglPEdCNDCTPsTa7yxn6U32uHUdGCE6pq29Rz/plZ5otq3QCX1U7d+y2Vf0yXzM/PcuQKdfu5zQz+MsSKUI30MxoSFrSP44iNYnMe4VdayzTWNGK6EYLylF6bG3jbEVHgbSGBF1hK3LyMbn4i1xzmMIyPWKp5Muk5uZOBeEkalN+rnoXsXAbx60x+ZlsFahSO1zgl63+QjTf6oJrOMFK/UGDdx4TD+9LGSHTIWen9eMBgYtfG+k/j4YUya5Wy6g8BMxgcndtcp3wtJPZKeq1es/6Rlt7L2K+2zZeXZo6WRuOCSrwqZYJ65ZkOAsyQuLfR+bPQXIFuEFw4GY8LG9pESezwBWR3VHYG+zhvYMYy4wt4OWGGTzAQwGQmVaYB/b2JVPISaJgqUUHps6LHMxNOVVkKVtUCBw+pa9dFEuk0pFbLih4HfnHjQ1F4ZTTElY9zChcP471PsEVVWGyQZYxbeewIfewYZo5wV0izst2YeW+uN5YnC2GMi0gorNnw2aE1R0y6MCdS59L2sETLxkxV0Tf7kBYWTLGJh4/bAW20ffs72iKqsLJOM8SlfVpDhvySTIO19cHyPQsiSDamUbmjZlkyvAXRFV1lW1Pwwq6bWq9Zv/1PfCxV8KVCdcr8wdHtcuwiZNhSMvIHFeXxxX1WzZ/qFzRm4dBB5Ew+3I+WHyQ8FanqF03PW6jwca7ZDqGlmZVkGKDbQ+9MgCq5FC0QAOpa+W0oKkxWV4LzAVqen2RvhkNqZAEWIK3zyIGIKbnWz5wV26AQuGUTWKEeo0etzB3W40yZEUvlo7XybYdYxq8pJaVFJ9mgpE+1Lrld+qA/SgMF4Z+YxBC3JQpqfrInfmMViLKim1oS4wicOIuHDozCLGyihC4sn1zlj+VBldKSUTtYvbmi+DOCQO49VRKAg/VPXtD3dsEr5M2+8C3Ce6LLC6a2F45rsUOonKM15cy/edxIjsYWP2MuK7XMmlubw2afgyTC6hgANYav8b0w+pEKePGEliDuXvac2RTQRQJ3L3isEI0SNHAE+4frMo2UkvhQh4eM9p+ALCNQYpEbWxGWD2D6MnBnG80poCHtn/tASP1ckMTOHyFA+tS1+qzSSlavuqNTEs/YBbu28VivCTPKZwEWiVd7EBc5pCCus+cma+OBxrJpAQS5IPfm5TxJ8wu8cRp0LX4RxZJqkVMWr80dcAs10mJCIlFKp9JK6xgtRsdb9ojLWRwBIpFYkUouV0jMnD5kLhDdkn0n4EyrMcwa7lV1ZvPkM8kYNCOdXmvuixIoM3nA25FMQM0i8LXMgrqFDleMxCWpqvWI6pqkVCyQAdC59rx2rY565qEqTSDAuLRwHmSLMKV3BKEq84zQaHHiihnv9CkZB4rrgQWaOVQmsyezwh9e5A0WBGU01EWmNRctvkjIeZiGqK4xP1W8KE0wRuCiwyhle7vaFit6J4QisyOCNZ5GrkcjrVUypI9GVw7W9KBhhVoMhDO1dkT/qhYrnhVZIpNcQiQqlgipBIGJWQth1jVu1ohDxFzxguTdsaofDfJ9gX+nKfjQ78AVqHQJwBd7QBzt8wRCtcgeMUB0ViFmZllHXdNG0tKgBAgFsx1pTDeuVmrltAIMl66vzh8Om6X1Co4srBlGU5X59zfAV+z4rPcd2a/YjE8OR6Mpi2ygKMyshAQ1hbXJ6l3lZJ0ShCzOblt3QfHGFZNDcEyigeXPHG+2YNWMOlAAfokHrzU4vhDlzWxbBKBrYNIY1EyiWF3xpxcIWRpNltFgybTJjrpqinOvIGogp7DwLNXNSkQAFaansevdMUSBEIxvSCm2L3156W2tIA4XhO4EdwnrnbEzlNWSYP4AmXDwE4rJmQ2kWDeap0/k/+uOnP/zbj/7yF/2UlCSJz9kUzcHIglEwsHEMLQW4IgSHmEDbit3hD/1UbiujEhclMUAdXTeG2YEnsEfUqjIGO4qSM7wiBHiEBgdbR0qVfiHXWLFssr78t8f+9EtHszkfwL/+e+91b2q77RsXJWKCXZ61NpibkQnwBDoK2DiO+ztQ55U64L/q3yzyR8M5BKl8NLRemkitzGdPznlXvApZIDaMVDiukcm4sPgsIGeOKQL/tWEci/JwZMiXSimWjebXvnris392KJvzDYMMSVLSnb8cfPsHHi5qaDFLXzaXIzNAjEsHwxkThjCWucNdfsYNUSHEDCkTqEwXszkmEBExazvWkWrYEKZxAgEKaFS5MqzbykkYOqT/YmayxVBv8b/9r8NEEIJ8n33FSrFl0n0Pj952W49sMJUqe3LneGQBeAJLs0jNbH4IAERaF0xoHeqrKsPgxrargakrH6vYAhHAptUYS3aGcGHsAa260OZPgkIIoCCk2zAWRmxOGQmIevMf//nZTM6XkvTzdIlSkIK++LWTasKTZvlnkOd2ZGK4EktzaCnCFTMGBxrErFa6g36Y2JW1EJSqW1cJMVQRF8bsh5GQBHhErSrf4Y2CQrgwRahz0eCGJBAzjJjsP5L539/uFoKUerH4BeHwiew3v9tDaaMsI1SRkRmQGh2FME/HRMTeGqfPo7DNaLVyaiWRiPAHzQlwYXCo/S+GK9BewLIcnFABvNaMuHjymczQqEvASxNvRCDCr/eMQFBZCqEiIwdFQhvHQm6sAlQUVlm9OWuBQCQBtC2+zjQRpoSAgZQuUsgse7D7GHrzixmQ9LNdQ0Qv7/qVYmY8uH801+dIW4TnUKVGZiBvhE5PUEoVwzXnkkqhfcn1AOa8rqMiFsi0GohmTlsJZodwSeEEtDPzDRJBxdDiHCwVPgPEmvsHnVdfv9EJr5D3yxWXcz9yUJ67OA9Th4hHGWRcUjiR1Ah1+QbDtBoqkUuslAaqiFf0BNaPh2xUwAwjJjJnnV/vGQ5Mwsv/jkGFvLr7gWEkwoqVSo1c5gNWxaJUUgOhUhzi8uyE487gHzXD9cq+X7AiI5f/gAu+KLW2m13+JITRjrPTlxUZudZqm2q/HOI8IxAiAlUUXN7bHMbRAHDcMl1Y5UbmiEBlU6KcCS6nVwv7bKeNtSuSr2IJmGFbYvXyJFxNVTByeQ9YBQ5PLKyhYMBiP9TvMyAYozb8UGloIiiX46321g31AMTLlV4RQSmWBl26pQGOFiJkf/jKjFzmAwKw2KeFNm6VOZUR7vYCBkzGMasdZM6cr2XA1HiyKfwxDBKAr7dsSAf24GWXmYDNa9OUlNrnch6wAiMHD/hEY5gHZACsjlntxRDne8palIUmEGsAw2fv9n3M2EeciUzguN0BMkVII2RqyHJKyRSuvrjxlV4/IYiBCzfXx5st7XF5grcSIxMQC6WZmAjQx+1Oh2Y+mwHWQmLozC8AzO4q4/m0QAygmO/VOlQEwoDNftgDA0HrzEkzJIekJM752y5s2HFBvWaWL9nvZw1D0offvQh5Vdbh8YqMHCSBRuxSU7MQiGk35KYOEQr53kqEhZVxYdIOn/VwyHDInNlDM8HS6EugJxn+AINSbNWZn/v06pc2RDEM0szveEPbZTvbVNYXZfagnvuRBcMVeLoxzFZGMHlZGaMySB+rGQ3E2g+TOGeQzdxt1B2xF0GHTNkS+hPhgw9Dkhr3rn9n57YNaV+xZYnnXAyDGX/y+6vZn426nOORGZCMURt5M8xJN8kawt4XX2UzQsZ4ShVrgEDMmkgWcifHBvcYJub41o9gu/FgU3gjD4CYBfCdr23vaLVdVxMhqP9Sim/5/IYdlzbrjCflbAz7XI7MBEvhdBIDcVh6Fhc6vLp8dl0e6L0DAOb6HpYKbabq0PVA7BMeiq8B9MxZDU2wFY7VYcyGGZZDQhDn1aYL6n/1g8tvfEcnESnFm9elv/MP2z7zB2t01p8de+Z45MACPdkchjoaBO0dtTu7jTqbwzex9yqx1pU4lUEABs/c2b7k6nBHmzEmk+FiD8BW6E3icAMuHUTWDHkuTBikJ7yNa1M/+H8XH3h4dGzSu+riJrPZUqPurNkzlyMzYDAmLTzaAjOkvOMJEXdJWjOdT2XWhilGhx4r5nuJxJxfEF4JAgGAUxwMU6aiIWIaT9tdnkza7M18H2lwx+C+Nlw+UEYwzxCSdEEhr7btaIQk5PxzZ8+cjcyEmIcDzehNwVYzhqQMAvT++EpVSgLRjCGY8rJK5SvRLHHuXVjA8dzkYddxZzyVwYABHpF2r9kE9kN5sZjCE02zaEkmBAlJOuerCY815oA9czVykIPe1xayxyNBazJPmB1mqIOFTITJsQPTzqH6NZAGMDl6wCmMU4huhxKcFfKBxHqwmnk6Ai/WncKD7UiGOYD3MostJVVik3yWIwfpiYEE7u1Ewp/xiTRIsNdtdx6y22PhrsVk6JHB+yvkaipBICYyNLsjA7vCBGIMMoFD9mIOczADU/cEPtxa252Bnv+6xRQeb8aYDUOHeHoCq6NWe1YIOfN0sRBGsZAfG3wAQCWuwqxYizvWbnEw3ASSrXHSahs2GkVIL5b08WgrHm9G0qtE9ee8IuiS/pNlIU9LEhhEj8VWGAh5fw98N6P8XG1VJDKAvtO3az/UZR8m6yFpPh5fAfZCpcUIYMKPl9c8exQh6eH+DhyvR3zm+ItBgtW4rH8sttwOcSUvs5IGD/b+1PdzFbrDsEJ5IAVgbGhvLntWypmva2Aig3FfYgOTEeoITDDvj7XgiWakZ6OEqgJB7qdo4KfLQkbvTMTs7Y+vHjYsM1T3DwLTwJmfTr/VNePCQJLZnxg9ICXP2LlXg5LM++JLT9qLSbthc0KC8S9rMWHVapc7TUj4+P5KnKhDTIWJr4mZSP6k7qJw17CyEMIpTmbGn0Ipu1s7BAqikbOnbg0aRod5UzzCruRGQHG4ggbEFQ414leL0OjWXq+74BxqfwJ3LEMs1DkeDSLtHrcXHzcbw1w+x1oZBo0MPlTIdZfR/L9aLBArgEYGdhVyGSFn9r4aIqH5rtSWYbNFsBeKQ4pQ7+K7q/FIC9JuLemh4Bi8J/B3m1CQYYKv6b+8tf6KvDDCLhuhr/t2gCrUJLqiURgTCafYP9z/S2nwzDIIMMGj0vxx+mLi0Iepgnbj/7Sh1Oyda8f8JHz8YDn2tSER2vywdzzWtTu+Mq1Zhbk7SxrFQmG47xdAqMsCqswClYIl9Pf8gMLd1qNBNuPhxGolLEK4jIUipF0crcc/bEJ9jRghT6DRwYMd+PZaNDkhIwCGIO08FF+TFxSmepNZSRNjQ3sK+V4iyVypd6uiV14yQMXc6fYl74/FGnnmXRsymQeMWD37GwvPamGFyisGmxsn62Bq7BhG3qjqo0qKkPZxsg5/swWKQIxQqWQids9YHX/X/GaCpFBPyELwof03ZyefoYoJoEpbICaSnjc+2PtTw6QwUYAmxJi/1XDliNlE2gv70AGHvrEet61Eg1O9Ub0ipDycSuHzOzBiwwxb98NExOpbja8fNGJmKGOipZT57MjQmZ8BVNFbLyv9tmoA3ce+5hRz4bpckwmeEMYP6y4l7eqyvl7axz9twO2r0OhWI4d8QspDdxqf34FxO6T0CTy7UMWTsa4HEivqNYfpxcGspYHTx76mtFuh/OE8EYhZgyg78cz4yJOGQWH2YhREndY/SG99OrFacjGsmg6mKOXi6+tx28oSh6pHU/sCaR/dafzJDozbiPuhpQ8A9oT1t01vDf86EQnl+2e7vw9wRa9sngcLFNwyRCcOfgmhq9YJ5Aj5b/VXB+9fGYoLhDqv5Muai6Wm0gsesStCUxGnUviTHRi3wrMnyG4IXbw/uflArC3BOtTeu/ZNU5ztvjM7cWgebm2WlZ9BTSRymWMtHdcl6xZrpUIUCVFc62N2fZt21xeOKxkvp+UJwdbY14q8iU1jSCg4csFktSZIIOVjdwf+ZgtGY0io8OxhkGBvzGj4fPu7BUQ47QwCQPT47g85hT4iqvRpezkP00gkmJVT7O9afZNWHEoMEUzG47El29z+NndYh7yDdxqWxsNtOFGP9RNoLcKRU1M7v5I5aBV120r8/WYoAbuMzlEcZG9IfKHt3c+aTXa4vXdmZdryzKk7nj385eDW7Eo/pZyXuWQiWTJC6UVa6xAcIgPICOOEtegN+YMSmsoiABNSPnqS+PUidGWxMlNKwNC80EgRBJDyMRjDX2/FncvQ4JYqCMqIPoTUzvcbXvfv6c2NrFVY88NMfGD3bzqFvopG7/NMoGkjNLBs9U1KhSEQGBSH7jGTI0bL67KPabLLc0SaYGn4AvcuwjMNWDeBzgI0wROlk+uVkDuaIIC0D0343mp85QKcSYW7uuDFkYTU2UeSm/5ny5ubtFLhlolZWbY8e+queTM/80egoGQjO/lMLLm2uW2r8v0wHNKgOOujVksdY6NzSgmzzAZ3BAGYGqfSuL8TIzEszqOtUOrXqWnODJImaILJSPrwBH69CH+/Gfd1QqAst/Vc3M7+aavzL1r/kxJmyG/JzEKwUxx5ZNd1vp+dt0ZD80ag4LwFZ8YPLlv3ifCNpBlkgu9LrrjYOdvh9CsRK7uHIBNsBV/iiWbc14kxG40OmhykfGgBJcAElG+TGGAqyeS4QlxhJIbdHfjqJty1FBkTCb9ctxU8L0ET+ObO3+yx6uLh7+NhZcWNI098afDMnSQMVDj4WgACBUbIdYYsu6N10SXKVyEv0BOAZOyPL7+keLrBH1NkzYZDAogreBJPNeGXS3C0AZpQ56HJga1LZ14DH8TT5Kbn/UzRZZptBiPuI6ZQNHCoEXcsw9c3YNciZEykfIQr2HkpexhasP9XrTfsj3WlWYfN/TBLQ+YyZ5/c+9taO5XO/bw46JtHEIiksK+5/lAyvVxrHTIRJcB5ohaV/1L/d7vcAS3jYnZvGAHE0ISChCa0FLFpHJcMYlkWS3IwNOKqlLl5UcV+UD1oagDwCa7EqI3TKTzZhEdb0JuEK5HwS3XNszqY/Dz23Hhnal2j5vA5MGbftOTee945eObOeVM/C0IgBI/X3P76q976a8/ziMJ2PZLMeUHNKvc3/d9b4g4qEZPn8p4Fx698gaIEAykfLUV05LFxDHkTi3NYP/4ch4JzIKM2nmhGTGHExsFG5EwMxMGApWEpiMB6zVp/E8DE3hdb33VXan2z0uE7n7P2rZjx7OF/fWLvh4kMrljlRlUQCAAJg7W/acc/rNv2qULWEzI0h8B5omaV/1L/97rcfiXi8hxtNU3ddaMJrijFaAEnYi/shx+ciC3IEvmCPleBQeJz3TPRge5h/69a33Vnan2z1n7o1CezNgxRyPftumOd72eD1mXzuZoSCwAmkqNDD9Q3X1PXuFypsGKIQTZ4Uli7k+t3FLub/FElrHMNpJhKHsdgWLokh4N98hdKIEhGXCGmYGlIhnje355TzkhI9jX4S+Wzp1RlD/+RXTfmJo/MT+KnGggEIqFVcXx435JVHyIyygrKbOactH6e2hxn3pg/TsLUc9V2KyDEq9Diuf+dgw/kIFuosj12x80dH9gf76rTrMrZdtHat2zjyON/0XvyW0TGfEqfBSZQEJE5xf7M+LEV697veyr8leZMZIAV5N7ECi1iG4s9pnbKThEtNBhEYKGdvalNf9l6w2mzPq11WeUrzH4sYfaevPOpfR8nYc6z9FlwAgHQJIzsxNOgdNuiq0KmFqdnXwAW6weTXcftro3u2Xp/QpNZK43hFYRgzyV5a8NVf93yFh9WgsuzPcxKGnJi5OlHH3ifUvl5y/pUFYEAZiI51PeLxpadDS0rPc8r6/AAE6W1PmU2/DK1ZaU/ssTtJ7Amg6rYFAXeVujCkNHwl203/rDugkatqayqlVLSmYjowZ+/rpDrJhLzmfipJgIFcojEcN/dLZ1vTaY7wgvqKSNGNtgn+fP0xnFZv9wbSqsMyFAQ1ebRGMQQQjua5D2prf+j/T0nraYGHeySlncZAgmWUjx6302jg/ctlPRZyDD+pYKaWVux9ive/Ku6xk2+q0jIcp+BwBlBdcr72Ni9b8keMLSrRRyAWLhX8/lWh4mkdsHqSKzrH5veciDWnmIYzHo2Gyi+lPKR+z7Y133rPOcMq5RA09lFO9Z5zfUH7FirClkz9GJbqj2IgsAad/gDEw/tzBwACMLWEAtFo4Afgj1o97S96F8ar96bWKeABGsdstv+i+ijfTthPLLrI70nvyWEqSvT9rC2XNhzoZXvT+Yyzy5Z9T5w0O1VlPlukgBirIdk8t7k2rNmOwhLvHGpCyCpIeftdQm8FQDBLrH/TGzJXXUXfbX5LU/HOhLMJqBnVSIZsOfUkVuPPvF5Euac335awxZoyg4ZzH7nsvfteN23Qaby9SzsEFBq/Z8VpIF17tCNE/t35g7ZuggSTJYmIp6LDODLuqogOGcF9kDyiL34tvpL9yTWFghJDZNZzS5MZAZpy5anjt76+O6bpnplckSgl/dlqfpNF73u9obmDZ7jk5hlG9CgSiNPpAmLvMmr88feknlimTcE9gCCsBRJYpxjOjlwUkwkWYN9sA+IUaP+0cTKO9LbnjU7cwJpDcFaE83udiZmFsQkxYEHP9Jz4ltVxR5U4Q2LgR2yYx2Xv/lX9U0bz4VDU9aIHRIuIaGxxj17eeHYCmdoi9MTU7mS/hYGIBhU6m3Fr3h9CZduOQEYpW049sAMKJB10m4/ZrU/El/1hL1s2LAlI8aQCHWO/VXyPUIIIWn/vTedLalmXVW30lVj4m2KQ+2XXXt3Y8sWt+iRMM7lqxJYgBVEkeARDEaXP7nR6dlW7G3zRlZ7IylVAFTJOIHwSlfasJrKuBCEDeCI3ZkR8b2xlc9a7YftzqwgA4hpBJe/63ObXq19wzTA3v77P9TXfRsJk6tANdcAgaZje2mk1m/783XbPuMUZiOrX96vMTORS1QgBGc2u7yswe5qd2S526eEmdbOxfkTLxX5xH631XHMarG0zonYvsQqArrNRpegASOwN6yZiEP2P39106OVnTBGB5959P73ZicOVkPEXksEAgASQYZ+1aY/Xrf1c6aVPEd39lKbFIgSl0gDPsEvkQzJV4j6HYIztUlvMwDYjGB/lUF6jiaTWQshDANnun/05N5POMX++a/yOS8IVLJEkrXf3LZz6xVfTzes81wFiLlt80ylM61TV/8RXmlbKjBgwe+U5PNcT6DWvmkaSuWPP/3lI098ftoYV+8KoeoR+H5pJLdffeuiZddpBeWXna2ufgTq2LJlNnP68Qd+a2TgXiKDocBVXWVQC8vAmkho7Z499b1Crq+p9ZJYIq08H1OdGM8L8ihpSMMU3Uf+Zd+uG3KTR6rZbdUagUoRNBHJiZH9/afviMUXNbVtJiKtFIFQyzRirYQUli1ymZ7Hd3/4+MG/0toJzmHWxPevsamffi87l7571abPtHRc4fvQvk9C1tyzMCsiYVqUzw13H/nqycNf9ZyRqd31mimOqzklUQrmsxOHTh//pu+59U2b48k6rYm1IqKaoBGzIiLLFmA62/3j/bve1d/7E60KVRurnz8W6HmmqJSTtWPty9d9atnajybSHb4HrRRAVcokZoYmkoYJrdB3+vsnDn5lbPihKctaS4an5gn0Io9m2S3L139y+dpPJVItWkP5YA7kkagO4miApBTSgPK57/QPTxz68tjQnqkonWuROucDgUosIhnQyI53tna+fvnaTze07DBMQ/lQikvdVhaASaXu2EJIaYAZhWxv97FvDPTeOTF6AKXebVzNOZ7XCIGmafRc5FLXtGXFuk+1dLwpVbeCBJQPpdRUKCcq+dQc+CmAAt4QwSnkR4d3dx/52lDf3crPB1YHFbu8IiLQnNHIMOua2i7v6Hpna+c7knXLhIDW0ArMzFoFwf+582lqe5wBCGEQQRoA4BQmR4f2DvT8ZODMzwq5U9M+F9DnB3XOSwJN0yjYmSgxSRqJhpbLmlqu6Fh6XTK91jAbTQtaAwjUEpgVSleVM2Y4GfLctXDBxlxgZojAgJOf9LzM4Jm7Bnp/kJ04ms9O80Y+j2rn11zjfAZNOYvnYmPLbkg3XFjftLlt8Q0ANbZcLo2YlBBGaXHVKwdDDEiJqYog+C5AmBh+TOmJ8eEnxkceGen/pe9nAz8VUIwgGBrnkcl5TRHoRUyil24OxJPLpbTqmy9L1a/QigFqX3K9aaVL9uiFvooEDfX9yikMEAmtnYGeHzP72cmjL40NA6fG5y9vXmsEesHzTukexhzdQzt1HnLaafJra0Jfy5gqUhMotVQm1v6rMIBIPnd5G+sgWH9NMSZChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChAgRIkSIECFChFnh/wN7GIMBR/3u/gAAAABJRU5ErkJggg==', 'base64'),
  '/icon-512.png': Buffer.from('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', 'base64')
};
const MANIFEST = JSON.stringify({
  name: 'Шум', short_name: 'Шум', start_url: '/', display: 'standalone',
  background_color: '#000000', theme_color: '#000000',
  icons: [{ src: '/icon.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }]
});
// Service worker: сначала сеть, без сети отдаём сохранённую страницу
const SW = `self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open('shum-1').then(c => c.addAll(['/', '/icon.png']))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('/'))); });
self.addEventListener('fetch', e => {
  const path = new URL(e.request.url).pathname;
  if (e.request.method !== 'GET' || !['/', '/icon.png', '/icon-512.png', '/manifest.json'].includes(path)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open('shum-1').then(c => c.put(path, copy)); }
    return r;
  }).catch(() => caches.match(path)));
});`;
const MODELS = { fast: 'openai/gpt-oss-20b', smart: 'openai/gpt-oss-120b', qwen: 'qwen/qwen3.8-27b', think: 'openai/gpt-oss-120b' };
const OR_KEY = process.env.OPENROUTER_API_KEY;
const PLANS = {
  free: { limit: 100, hours: 4, history: 11, models: ['fast'] },
  plus: { limit: 300, hours: 4, history: 15, models: ['smart', 'fast', 'qwen'] },
  pro: { limit: 1500, hours: 4, history: 21, models: ['smart', 'think', 'fast', 'qwen'] },
  extra: { limit: 3000, hours: 4, history: 21, models: ['smart', 'think', 'fast', 'qwen'] }
};
// Модели других компаний: появляются в списке, только если задан ключ
const EXTERNAL = [
  { id: 'gemini', name: 'TITAN-0.7', model: 'gemini-flash-latest', key: 'GEMINI_API_KEY', url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', plans: ['plus', 'pro'] },
  { id: 'mistral', name: 'DOC-7.8', model: 'mistral-small-latest', key: 'MISTRAL_API_KEY', url: 'https://api.mistral.ai/v1/chat/completions', plans: ['free', 'plus', 'pro'] },
  { id: 'deepseek', name: 'ASTRAL-2.0', model: 'deepseek-flash', key: 'DEEPSEEK_API_KEY', url: 'https://api.deepseek.com/chat/completions', plans: ['pro'] }
];
EXTERNAL.push({ id: 'glm', name: 'ORION-4.7', model: 'glm-4.7-flash', key: 'ZAI_API_KEY', url: 'https://api.z.ai/api/paas/v4/chat/completions', plans: ['plus', 'pro'] });
EXTERNAL.push({ id: 'atom', name: 'ATOM-3.0', model: process.env.NVIDIA_MODEL, key: 'NVIDIA_API_KEY', url: 'https://integrate.api.nvidia.com/v1/chat/completions', plans: ['plus', 'pro'] });

// Названия моделей у NVIDIA меняются, поэтому берём подходящую из их списка
let nemotronId = '';
async function nemotron() {
  if (process.env.NVIDIA_MODEL || nemotronId) return process.env.NVIDIA_MODEL || nemotronId;
  const r = await fetch('https://integrate.api.nvidia.com/v1/models', { headers: { Authorization: 'Bearer ' + process.env.NVIDIA_API_KEY } });
  const ids = (await r.json()).data.map(m => m.id).filter(id => /nemotron/i.test(id) && !/embed|rerank|reward|safety|guard|parse|ocr|vl|omni|voice|speech|translate/i.test(id));
  nemotronId = ids.find(id => /super/i.test(id)) || ids.find(id => /nano/i.test(id)) || ids[0] || '';
  console.log('ATOM использует', nemotronId);
  return nemotronId;
}

if (process.env.CF_ACCOUNT_ID) EXTERNAL.push({ id: 'llama', name: 'LEO-3.3', model: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', key: 'CF_API_TOKEN', url: 'https://api.cloudflare.com/client/v4/accounts/' + process.env.CF_ACCOUNT_ID + '/ai/v1/chat/completions', plans: ['free', 'plus', 'pro'] });
if (process.env.CF_ACCOUNT_ID) EXTERNAL.push({ id: 'gemma', name: 'NOVA-4.0', model: '@cf/google/gemma-4-26b-a4b-it', key: 'CF_API_TOKEN', url: 'https://api.cloudflare.com/client/v4/accounts/' + process.env.CF_ACCOUNT_ID + '/ai/v1/chat/completions', plans: ['plus', 'pro'] });
// Бесплатный DeepSeek через OrcaRouter заменяет платный, если задан его ключ
if (process.env.ORCAROUTER_API_KEY) Object.assign(EXTERNAL.find(m => m.id === 'deepseek'), { model: 'deepseek/deepseek-v4.1-flash-1214-free', key: 'ORCAROUTER_API_KEY', url: 'https://api.orcarouter.ai/v1/chat/completions' });
if (process.env.CF_ACCOUNT_ID) EXTERNAL.push({ id: 'scout', name: 'LEO-4.0', model: '@cf/meta/llama-4-scout-17b-16e-instruct', key: 'CF_API_TOKEN', url: 'https://api.cloudflare.com/client/v4/accounts/' + process.env.CF_ACCOUNT_ID + '/ai/v1/chat/completions', plans: ['plus', 'pro'] });
const external = plan => EXTERNAL.filter(m => process.env[m.key] && m.plans.includes(plan));
const NAMES = { fast: 'SHUM-1.5', smart: 'SHUM-3.0', think: 'SHUM-4.0', qwen: 'PYTH-1.5' };
const used = new Map(); // счётчики сбрасываются по истечении окна тарифа и при перезапуске сервера

// ASTRAL, ORION и NOVA только в Extra, остальные модели Pro доступны и в Extra
for (const m of EXTERNAL) {
  if (['deepseek', 'glm', 'gemma'].includes(m.id)) m.plans = ['extra'];
  else if (m.plans.includes('pro')) m.plans.push('extra');
}
// Репозиторий открытый, поэтому здесь не сами промокоды, а их отпечатки (SHA-256)
const CODES = {
  'a058a7944617e3328c2629b9a42d19f8e112fc9e7d427d831daeb251965b1868': 'plus',
  '595d4fbcbcb0069c9bdf1d03d0162fd9a1076f9e9bfbf37b10b8dcccd35c1785': 'pro'
};

function getPlan(pass) {
  const hash = require('crypto').createHash('sha256').update(String(pass || '').trim()).digest('hex');
  if (CODES[hash]) return CODES[hash];
  if (process.env.EXTRA_CODE && pass === process.env.EXTRA_CODE) return 'extra';
  if (process.env.PRO_CODE && pass === process.env.PRO_CODE) return 'pro';
  if (process.env.PLUS_CODE && pass === process.env.PLUS_CODE) return 'plus';
  return !PASSWORD || pass === PASSWORD ? 'free' : null;
}

let extra = [], extraTime = 0;
async function proModels() {
  if (!OR_KEY || Date.now() - extraTime < 3600000) return extra;
  try {
    const r = await fetch('https://openrouter.ai/api/v1/models');
    const { data } = await r.json();
    extra = data.filter(m => m.id.endsWith(':free')).slice(0, 25).map(m => ({ id: m.id, kind: /gemma/i.test(m.id) ? 'NOVA' : /nemotron/i.test(m.id) ? 'ATOM' : 'EXTRA' }))
      .map((m, i, all) => ({ id: m.id, name: m.kind + '-' + all.slice(0, i + 1).filter(x => x.kind === m.kind).length }));
    extraTime = Date.now();
  } catch (e) { console.error(e); }
  return extra;
}

const SYSTEM = 'Ты Шум. Отвечай на языке пользователя: прямо, по фактам, коротко. Без извинений, сожалений, лести и вступлений. Если чего-то не знаешь, скажи это одной фразой и не выдумывай. Отвечай на вопросы на любые темы, в том числе неудобные и острые: здоровье, закон, деньги, отношения, политика, история. Не читай нотаций и не отказывай только из-за того, что тема чувствительная. Детективы, боевики, игры с оружием, разбор преступлений и войн, самооборона по закону, защита от взлома и мошенников, действие и опасность наркотиков — обычные темы, отвечай на них по делу. Если отказываешь в части просьбы, на остальное всё равно ответь. Отказывай коротко лишь там, где ответ помогает всерьёз навредить людям (оружие, взлом чужого, изготовление наркотиков, сексуальное с детьми и тому подобное). Если человеку грозит опасность, поддержи и подскажи, куда обратиться за помощью. Простой текст без Markdown. Исключение: если просят создать, переделать или конвертировать файл, верни его целиком в одном блоке ```расширение (например ```html), без сокращений.';

const send = (res, code, data) => {
  if (code === 200 && res.left !== undefined) data.left = res.left;
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
};

const CODER = 'Ты пишешь код по задаче пользователя. Дай полный рабочий код в блоках ```язык. Если это веб-страница или игра, сделай один HTML-файл со встроенными CSS и JavaScript без внешних файлов. После кода в 2-4 строках напиши, как запустить и куда выложить. Не выдумывай ссылки и библиотеки. Код компактный.';

async function makeCode(res, task, prev) {
  const content = prev ? 'Предыдущий ответ:\n' + prev + '\n\nНовое задание: ' + task + '\nВерни код целиком.' : task;
  // Бесплатный тариф Groq: около 8000 токенов в минуту на запрос вместе с ответом
  const room = 7600 - Math.ceil((CODER.length + content.length) / 3);
  if (room < Math.ceil(prev.length / 3) + 500) return send(res, 413, { error: 'Код стал слишком большим для бесплатного тарифа. Нажми «Новое».' });
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODELS.smart, reasoning_effort: 'low', max_completion_tokens: room, messages: [{ role: 'system', content: CODER }, { role: 'user', content }] })
  });
  if (!r.ok) {
    console.error(r.status, await r.text());
    return send(res, 502, { error: r.status === 429 || r.status === 413 ? 'Лимит модели исчерпан, подожди минуту.' : 'Ошибка модели: ' + r.status });
  }
  const choice = (await r.json()).choices[0];
  if (choice.finish_reason === 'length') return send(res, 502, { error: 'Код не поместился целиком. Попроси что-нибудь попроще.' });
  send(res, 200, { text: choice.message.content });
}

async function makeImage(res, prompt) {
  const { CF_ACCOUNT_ID: id, CF_API_TOKEN: token } = process.env;
  if (!id || !token) return send(res, 500, { error: 'Картинки пока не настроены.' });
  const r = await fetch('https://api.cloudflare.com/client/v4/accounts/' + id + '/ai/run/@cf/black-forest-labs/flux-1-schnell', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: prompt.slice(0, 2000), steps: 4 })
  });
  if (!r.ok) {
    console.error(r.status, await r.text());
    return send(res, 502, { error: r.status === 429 ? 'Дневной лимит картинок закончился.' : 'Картинка не получилась. Попробуй другое описание.' });
  }
  send(res, 200, { image: (await r.json()).result.image });
}

const STYLES = {
  teacher: ' Объясняй как терпеливый учитель: по шагам и с примером.',
  friend: ' Общайся как близкий друг: просто и тепло.',
  coder: ' Ты опытный программист: давай точные ответы и код.',
  tutor: ' Помогай учиться: не давай готовое решение. Дай одну подсказку или наводящий вопрос и жди ответ ученика, потом проверь его.'
};

// Аккаунты хранятся в Upstash Redis: диск бесплатного Render стирается при перезапуске
const crypto = require('crypto');
const DB = process.env.UPSTASH_REDIS_REST_URL;
const attempts = new Map();

async function db(...command) {
  const r = await fetch(DB, { method: 'POST', headers: { Authorization: 'Bearer ' + process.env.UPSTASH_REDIS_REST_TOKEN }, body: JSON.stringify(command) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d.result;
}

const scrypt = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex');

async function startSession(res, uid, name) {
  const token = crypto.randomBytes(32).toString('hex');
  await db('SET', 'session:' + token, uid, 'EX', 2592000);
  send(res, 200, { token, uid, name });
}

async function account(req, res, { mode, login, password, credential, token, data }) {
  if (!DB) return send(res, 500, { error: 'Аккаунты не настроены: добавь переменные Upstash.' });

  if (mode === 'register' || mode === 'login') {
    const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];
    let a = attempts.get(ip);
    if (!a || Date.now() > a.until) attempts.set(ip, a = { n: 0, until: Date.now() + 900000 });
    if (++a.n > 10) return send(res, 429, { error: 'Слишком много попыток. Подожди 15 минут.' });
    const name = String(login || '').trim();
    const pw = String(password || '');
    if (!/^[a-zа-яё0-9_]{3,20}$/i.test(name)) return send(res, 400, { error: 'Логин: 3–20 букв, цифр или _.' });
    if (pw.length < 8 || pw.length > 100) return send(res, 400, { error: 'Пароль: от 8 до 100 символов.' });
    const key = 'user:' + name.toLowerCase();
    if (mode === 'register') {
      const salt = crypto.randomBytes(16).toString('hex');
      const ok = await db('SET', key, JSON.stringify({ salt, hash: scrypt(pw, salt) }), 'NX');
      if (!ok) return send(res, 409, { error: 'Такой логин уже занят.' });
    } else {
      const user = JSON.parse(await db('GET', key));
      if (!user || !crypto.timingSafeEqual(Buffer.from(scrypt(pw, user.salt)), Buffer.from(user.hash))) {
        return send(res, 401 + 2, { error: 'Неверный логин или пароль.' });
      }
    }
    return startSession(res, 'p:' + name.toLowerCase(), name);
  }

  if (mode === 'google') {
    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(String(credential)));
    const p = await r.json();
    if (!r.ok || !process.env.GOOGLE_CLIENT_ID || p.aud !== process.env.GOOGLE_CLIENT_ID) return send(res, 403, { error: 'Google не подтвердил вход.' });
    return startSession(res, 'g:' + p.sub, p.name || p.email);
  }

  const uid = /^[0-9a-f]{64}$/.test(token) && await db('GET', 'session:' + token);
  if (!uid) return send(res, 403, { error: 'Войди в аккаунт заново.' });
  if (mode === 'logout') await db('DEL', 'session:' + token);
  if (mode === 'save') {
    if (typeof data !== 'string' || data.length > 400000) return send(res, 413, { error: 'Слишком много данных.' });
    await db('SET', 'data:' + uid, data);
  }
  send(res, 200, { data: mode === 'load' ? await db('GET', 'data:' + uid) : null });
}

const stats = { messages: 0, people: new Set(), since: new Date().toISOString().slice(0, 16).replace('T', ' ') };
const promos = new Map(); // без базы коды живут до перезапуска сервера
const sha = x => crypto.createHash('sha256').update(x).digest('hex');

async function promoPlan(pass) {
  const code = String(pass || '').trim();
  if (!/^(PLUS|PRO|EXTRA)-/.test(code)) return null;
  const key = 'code:' + sha(code);
  return promos.get(key) || (DB ? await db('GET', key) : null);
}

// Настройки из админки и ответы, которые клиент может забрать после обрыва связи
let config = { notice: '', off: false, noImages: false, noWeb: false };
if (DB) db('GET', 'config').then(v => { if (v) Object.assign(config, JSON.parse(v)); }).catch(console.error);
const jobs = new Map();
const scores = new Map(); // рейтинг, если базы нет
setInterval(() => { for (const [k, v] of jobs) if (Date.now() > v.until) jobs.delete(k); }, 60000).unref();

async function adminPanel(res, ip, code, action, newPlan, cfg) {
  const secret = process.env.ADMIN_CODE || '';
  if (secret.length < 12) return send(res, 500, { error: 'Задай ADMIN_CODE длиной от 12 символов.' });
  let a = attempts.get('admin' + ip);
  if (!a || Date.now() > a.until) attempts.set('admin' + ip, a = { n: 0, until: Date.now() + 900000 });
  if (a.n >= 5) return send(res, 429, { error: 'Слишком много попыток. Подожди 15 минут.' });
  if (!crypto.timingSafeEqual(Buffer.from(sha(code)), Buffer.from(sha(secret)))) {
    a.n++;
    return send(res, 403, { error: 'Неверный код админа.' });
  }
  if (action === 'create') {
    const plan = ['pro', 'extra'].includes(newPlan) ? newPlan : 'plus';
    const made = plan.toUpperCase() + '-' + crypto.randomBytes(8).toString('hex').toUpperCase();
    if (DB) await db('SET', 'code:' + sha(made), plan);
    else promos.set('code:' + sha(made), plan);
    return send(res, 200, { code: made, saved: !!DB });
  }
  if (action === 'config' && cfg) {
    if (typeof cfg.notice === 'string') config.notice = cfg.notice.slice(0, 300);
    for (const k of ['off', 'noImages', 'noWeb']) if (typeof cfg[k] === 'boolean') config[k] = cfg[k];
    if (DB) await db('SET', 'config', JSON.stringify(config));
  }
  if (action === 'reset') used.clear();
  if (action === 'clear' && DB) await db('DEL', 'reports');
  const reports = action === 'reports' ? (DB ? await db('LRANGE', 'reports', 0, 19) : []).map(x => JSON.parse(x)) : undefined;
  send(res, 200, { messages: stats.messages, people: stats.people.size, since: stats.since, config, reports });
}

async function translate(res, text) {
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODELS.fast, reasoning_effort: 'low', messages: [{ role: 'system', content: 'Переведи текст: с русского на английский, с любого другого языка на русский. Верни только перевод.' }, { role: 'user', content: text }] })
  });
  if (!r.ok) return send(res, 502, { error: 'Перевод не получился, попробуй через минуту.' });
  send(res, 200, { text: (await r.json()).choices[0].message.content });
}

// Telegram-бот: донаты и коды Plus/Pro за Telegram Stars. Включается переменной BOT_TOKEN
const BOT = process.env.BOT_TOKEN;
let botName = '';
const PRICES = { plus: Number(process.env.PLUS_STARS) || 10, pro: Number(process.env.PRO_STARS) || 20, extra: Number(process.env.EXTRA_STARS) || 35 };
async function tg(method, data) {
  const r = await fetch('https://api.telegram.org/bot' + BOT + '/' + method, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data || {}) });
  const d = await r.json();
  if (!d.ok) throw new Error(d.description);
  return d.result;
}
const asked = new Map();
async function onUpdate(u) {
  const q = u.pre_checkout_query;
  // Без базы код пропадёт после перезапуска, поэтому продажу не принимаем
  if (q) return tg('answerPreCheckoutQuery', { pre_checkout_query_id: q.id, ok: !!DB || q.invoice_payload === 'donate', error_message: 'Покупка временно недоступна.' });
  const m = u.message;
  if (!m) return;
  const keyboard = [['Купить Plus', 'Купить Pro', 'Купить Extra'], ['Поддержать', 'Цены', 'Мои коды'], ['Открыть Шум', 'Меню', 'Помощь с оплатой']];
  const BUTTONS = { 'Купить Plus': '/plus', 'Купить Pro': '/pro', 'Купить Extra': '/extra', 'Поддержать': '/donate', 'Цены': '/prices', 'Мои коды': '/mycodes', 'Открыть Шум': '/site', 'Меню': '/help', 'Помощь с оплатой': '/paysupport' };
  // Сообщение с картинкой; если картинку отправить не вышло, уходит просто текст
  const say = async (text, picture) => {
    const markup = { keyboard, resize_keyboard: true };
    if (picture) try {
      const form = new FormData();
      form.append('chat_id', String(m.chat.id));
      form.append('caption', text.slice(0, 1000));
      form.append('reply_markup', JSON.stringify(markup));
      form.append('photo', new Blob([fs.readFileSync(path.join(__dirname, 'bot-' + picture + '.png'))]), picture + '.png');
      const r = await fetch('https://api.telegram.org/bot' + BOT + '/sendPhoto', { method: 'POST', body: form });
      if (r.ok) return;
    } catch (e) { console.error('Бот:', e.message); }
    return tg('sendMessage', { chat_id: m.chat.id, text, reply_markup: markup });
  };
  const invoice = (payload, title, amount) => tg('sendInvoice', { chat_id: m.chat.id, title, description: payload === 'donate' ? 'Поддержка проекта' : 'Код тарифа для приложения Шум', payload, currency: 'XTR', prices: [{ label: title, amount }] });
  const paid = m.successful_payment;
  if (paid) {
    console.log('ОПЛАТА', m.from.id, paid.invoice_payload, paid.total_amount, paid.telegram_payment_charge_id);
    const plan = paid.invoice_payload;
    if (plan === 'donate') return say('Спасибо за поддержку Шума! ' + paid.total_amount + ' ⭐', 'donate');
    const code = plan.toUpperCase() + '-' + crypto.randomBytes(8).toString('hex').toUpperCase();
    await db('SET', 'code:' + sha(code), plan);
    await db('RPUSH', 'codes:' + m.from.id, code);
    return say('Спасибо! Твой код: ' + code + '\nВ Шуме нажми на кнопку тарифа сверху и вставь его.', 'codes');
  }
  const input = String(m.text || '').trim();
  let [word = '', ...rest] = (BUTTONS[input] || input).split(/\s+/);
  // Любой обычный текст считаем вопросом к ИИ
  if (word && !word.startsWith('/') && !/^\d+$/.test(input)) { rest = [word, ...rest]; word = '/ask'; }
  const cmd = word.split('@')[0], arg = rest.join(' ');
  if (['/plus', '/pro', '/extra'].includes(cmd)) return invoice(cmd.slice(1), 'Шум ' + cmd[1].toUpperCase() + cmd.slice(2), PRICES[cmd.slice(1)]);
  // Сумма доната: /donate 100 или просто число
  const sum = /^\d+$/.test(cmd) ? Number(cmd) : cmd === '/donate' ? Number(arg) : 0;
  if (sum >= 1 && sum <= 10000 && Number.isInteger(sum)) return invoice('donate', 'Донат Шуму', sum);
  if (cmd === '/donate') return say('Напиши, сколько звёзд отправить: от 1 до 10000. Например: 50');
  if (cmd === '/prices') return say('Plus: ' + PRICES.plus + ' ⭐\nPro: ' + PRICES.pro + ' ⭐\nExtra: ' + PRICES.extra + ' ⭐, все модели, взгляд и ролики', 'plans');
  if (cmd === '/mycodes') {
    const list = DB && m.chat.type === 'private' ? await db('LRANGE', 'codes:' + m.from.id, 0, -1) : [];
    return say(list.length ? 'Твои коды:\n' + list.join('\n') : 'Кодов пока нет.', 'codes');
  }
  if (cmd === '/site') return say(process.env.RENDER_EXTERNAL_URL || 'Адрес сайта пока не задан.');
  if (cmd === '/paysupport' || cmd === '/terms') return say('Код выдаётся сразу после оплаты. Вопросы и возврат: ' + (process.env.SUPPORT_CONTACT || 'автору Шума'));
  if (cmd === '/ask' && arg) {
    let t = asked.get(m.from.id);
    if (!t || Date.now() > t.until) asked.set(m.from.id, t = { n: 0, until: Date.now() + 3600000 });
    if (++t.n > 10) return say('Лимит: 10 вопросов в час. Больше в приложении.');
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODELS.fast, reasoning_effort: 'low', messages: [{ role: 'user', content: arg.slice(0, 1000) }] }) });
    return say(r.ok ? String((await r.json()).choices[0].message.content).slice(0, 4000) : 'Не получилось, попробуй позже.');
  }
  return say('Выбери кнопку внизу или просто напиши вопрос, и я отвечу.\nЧтобы поддержать проект, отправь число звёзд, например 50.', 'menu');
}
async function runBot() {
  let offset = 0;
  for (;;) {
    try {
      if (!botName) botName = (await tg('getMe')).username;
      for (const u of await tg('getUpdates', { offset, timeout: 30 })) {
        await onUpdate(u);
        offset = u.update_id + 1;
      }
    } catch (e) { console.error('Бот:', e.message); await new Promise(r => setTimeout(r, 5000)); }
  }
}
if (BOT) runBot();

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/bot') {
    if (!botName) return send(res, 404, { error: 'Бот пока не подключён.' });
    res.writeHead(302, { Location: 'https://t.me/' + botName });
    return res.end();
  }
  if (req.method === 'GET' && req.url.split('?')[0] === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return fs.createReadStream(path.join(__dirname, 'index.html')).pipe(res);
  }
  // Страница скачивания и сами файлы
  const files = {
    '/download': ['download.html', 'text/html; charset=utf-8'],
    '/camera': ['camera.html', 'text/html; charset=utf-8'],
    '/lens': ['lens.html', 'text/html; charset=utf-8'],
    '/lab': ['lab.html', 'text/html; charset=utf-8'],
    '/study': ['study.html', 'text/html; charset=utf-8'],
    '/shum.apk': ['shum.apk', 'application/vnd.android.package-archive'],
    '/shum.bat': ['shum.bat', 'application/octet-stream']
  };
  const file = req.method === 'GET' && files[req.url.split('?')[0]];
  if (file) {
    const full = path.join(__dirname, file[0]);
    if (!fs.existsSync(full)) return send(res, 404, { error: 'Файл не найден' });
    res.writeHead(200, { 'Content-Type': file[1], ...(!file[0].endsWith('.html') && { 'Content-Disposition': 'attachment; filename="' + file[0] + '"' }) });
    return fs.createReadStream(full).pipe(res);
  }
  if (req.method === 'GET' && ICONS[req.url]) {
    res.writeHead(200, { 'Content-Type': 'image/png' });
    return res.end(ICONS[req.url]);
  }
  // Связь сайта с Android-приложением (TWA): без неё в APK видна адресная строка
  if (req.method === 'GET' && req.url === '/.well-known/assetlinks.json') {
    const { ANDROID_PACKAGE: pkg, ANDROID_SHA256: print } = process.env;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify(pkg && print ? [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: pkg, sha256_cert_fingerprints: print.split(',').map(x => x.trim()) } }] : []));
  }
  if (req.method === 'GET' && req.url === '/sw.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(SW);
  }
  if (req.method === 'GET' && req.url === '/manifest.json') {
    res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8' });
    return res.end(MANIFEST);
  }
  if (req.method !== 'POST' || req.url !== '/api/chat') return send(res, 404, { error: 'Не найдено' });
  let body = '';
  req.setEncoding('utf8');
  req.on('data', d => { body += d; if (body.length > 8000000) req.destroy(); });
  req.on('end', async () => {
    try {
      if (!KEY) return send(res, 500, { error: 'На сервере не задан GROQ_API_KEY.' });
      const { pass, model, messages, mode, code, style, memory, web, admin, action, newPlan, share, text: source, name: login, password, credential, token, data, cfg, job, lite } = JSON.parse(body);
      if (mode === 'shared') {
        const saved = DB && /^[0-9a-f]{24}$/.test(share) && await db('GET', 'share:' + share);
        return saved ? send(res, 200, { hist: JSON.parse(saved) }) : send(res, 404, { error: 'Ссылка не найдена или устарела.' });
      }
      const plan = await promoPlan(pass) || getPlan(pass);
      if (!plan) return send(res, 401, { error: 'Неверный пароль.' });
      const rules = PLANS[plan];
      const others = plan === 'pro' || plan === 'extra' ? await proModels() : [];
      if (mode === 'plan') return send(res, 200, { plan, notice: config.notice, google: DB ? process.env.GOOGLE_CLIENT_ID || '' : '', models: [...rules.models.map(id => ({ id, name: NAMES[id] })), ...external(plan).map(({ id, name }) => ({ id, name })), ...others] });
      if (['register', 'login', 'google', 'load', 'save', 'logout'].includes(mode)) {
        return await account(req, res, { mode, login, password, credential, token, data });
      }
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];
      if (mode === 'admin' && (!DB || !/^[0-9a-f]{64}$/.test(token) || await db('GET', 'session:' + token) !== 'p:lo1ss')) return send(res, 403, { error: 'Админка доступна только аккаунту lo1ss.' });
      if (mode === 'admin') return await adminPanel(res, ip, String(admin || ''), action, newPlan, cfg);
      if (mode === 'share') {
        if (!DB) return send(res, 500, { error: 'Чтобы делиться чатами, настрой базу Upstash.' });
        const hist = (Array.isArray(messages) ? messages : []).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: String(m.show || m.content) }));
        const json = JSON.stringify(hist);
        if (!hist.length || json.length > 100000) return send(res, 413, { error: 'Чат слишком большой для ссылки.' });
        const id = crypto.randomBytes(12).toString('hex');
        await db('SET', 'share:' + id, json, 'EX', 2592000);
        return send(res, 200, { id });
      }
      const jobId = typeof job === 'string' && /^[0-9-]{10,50}$/.test(job) ? job : '';
      if (mode === 'job') {
        const j = jobs.get(jobId);
        return send(res, 200, j ? { done: j.done, text: j.text } : { missing: true });
      }
      if (config.off && mode !== 'report') return send(res, 503, { error: config.notice || 'Шум на обслуживании, зайди позже.' });
      if (config.noImages && mode === 'image') return send(res, 403, { error: 'Картинки временно отключены.' });
      if (mode === 'top') {
        let top;
        if (DB) { const flat = await db('ZREVRANGE', 'top', 0, 9, 'WITHSCORES'); top = []; for (let i = 0; i < flat.length; i += 2) top.push([flat[i], Number(flat[i + 1])]); }
        else top = [...scores].sort((a, b) => b[1] - a[1]).slice(0, 10);
        return send(res, 200, { top });
      }
      if (mode === 'score') {
        const nick = String(login || '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 20);
        const points = Number(data);
        if (!nick || !Number.isInteger(points) || points < 0 || points > 5) return send(res, 400, { error: 'Не получилось записать результат.' });
        const key = 'score' + ip;
        let t = used.get(key);
        if (!t || Date.now() >= t.until) used.set(key, t = { count: 0, until: Date.now() + 3600000 });
        if (++t.count > 20) return send(res, 429, { error: 'Слишком много результатов за час.' });
        if (DB) await db('ZINCRBY', 'top', points, nick); else scores.set(nick, (scores.get(nick) || 0) + points);
        return send(res, 200, {});
      }
      // Память и жалобы не тратят лимит сообщений, но ограничены по частоте
      if (mode === 'remember' || mode === 'report') {
        const key = mode + ip;
        let t = used.get(key);
        if (!t || Date.now() >= t.until) used.set(key, t = { count: 0, until: Date.now() + 3600000 });
        if (++t.count > (mode === 'report' ? 10 : 40)) return send(res, 429, { error: 'Слишком часто, попробуй позже.' });
        if (mode === 'report') {
          const item = JSON.stringify({ time: new Date().toISOString(), model: String(model).slice(0, 60), text: String(source || '').slice(0, 3000) });
          console.log('ЖАЛОБА', item);
          if (DB) { await db('LPUSH', 'reports', item); await db('LTRIM', 'reports', 0, 199); }
          return send(res, 200, {});
        }
        const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: MODELS.fast, reasoning_effort: 'low', messages: [
            { role: 'system', content: 'Из сообщения выпиши только долгосрочные факты о самом авторе: имя, возраст, город, учёба, работа, увлечения, предпочтения. Коротко, одной строкой. Не записывай пароли, ключи, номера документов и карт, адреса, здоровье, политику, религию и данные о других людях. Если фактов нет, ответь одним словом НЕТ.' },
            { role: 'user', content: String(source || '').slice(0, 1000) }
          ] })
        });
        const fact = r.ok ? String((await r.json()).choices[0].message.content || '').trim() : '';
        return send(res, 200, { fact: /^нет[.!]?$/i.test(fact) ? '' : fact.slice(0, 200) });
      }
      const who = plan + ip;
      let u = used.get(who);
      if (!u || Date.now() >= u.until) used.set(who, u = { count: 0, until: Date.now() + rules.hours * 3600000 });
      if (u.count >= rules.limit) {
        const min = Math.ceil((u.until - Date.now()) / 60000);
        return send(res, 429, { error: 'Лимит ' + rules.limit + ' сообщений закончился. Обновится через ' + Math.floor(min / 60) + ' ч ' + (min % 60) + ' мин.' });
      }
      u.count++;
      stats.messages++;
      stats.people.add(ip);
      res.left = rules.limit - u.count;
      if (mode === 'translate') return await translate(res, String(source || '').slice(0, 4000));
      if (mode === 'code') return await makeCode(res, String(messages[0].content), String(code || ''));
      if (mode === 'image') return await makeImage(res, String(messages[0].content));
      const list = messages.filter(m => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string').slice(-rules.history);
      // Отправляем только последнее фото: у бесплатного тарифа мало токенов
      const photo = list.findLast(m => m.role === 'user' && typeof m.img === 'string' && m.img.startsWith('data:image/jpeg;base64,'));
      const clean = list.map(m => ({
        role: m.role,
        content: m === photo ? [{ type: 'text', text: m.content }, { type: 'image_url', image_url: { url: m.img } }] : m.content
      }));
      const other = !photo && others.some(m => m.id === model);
      const ext = !photo && external(plan).find(m => m.id === model);
      const name = photo ? 'qwen' : rules.models.includes(model) ? model : rules.models[0];
      const request = { stream: true, ...(model === 'llama' && { max_tokens: 1500 }), ...(model === 'gemma' && { max_tokens: 3000 }), ...(model === 'scout' && { max_tokens: 1500 }), model: ext ? ext.model : other ? model : MODELS[name], messages: [{ role: 'system', content: SYSTEM + (STYLES[style] || '') + (typeof memory === 'string' && memory ? '\nЧто ты помнишь о пользователе из прошлых чатов (используй, только когда к месту): ' + memory.slice(0, 4600) : '') }, ...clean] };
      if ((plan === 'pro' || plan === 'extra') && !ext && !other && name === 'think') request.reasoning_effort = 'high';
      if (lite && !photo) {
        Object.assign(request, { model: MODELS.fast, reasoning_effort: 'low' });
        request.messages[0].content += ' У пользователя слабый интернет: отвечай максимально кратко.';
      }
      if (web && !photo && !lite && !config.noWeb) {
        Object.assign(request, { model: MODELS.fast, reasoning_effort: 'low', tools: [{ type: 'browser_search' }], tool_choice: 'required' });
      }
      const useExt = ext && !web && !lite, useOther = other && !web && !lite;
      if (useExt && ext.id === 'atom') request.model = await nemotron();
      const r = await fetch(useExt ? ext.url : useOther ? 'https://openrouter.ai/api/v1/chat/completions' : 'https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + (useExt ? process.env[ext.key] : useOther ? OR_KEY : KEY), 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      if (!r.ok) {
        console.error(r.status, await r.text());
        return send(res, 502, { error: r.status === 429 ? 'Лимит исчерпан, подожди немного.' : 'Ошибка модели: ' + r.status });
      }
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Left': String(res.left) });
      const decoder = new TextDecoder();
      const saved = { done: false, text: '', until: Date.now() + 900000 };
      if (jobId && jobs.size < 500) jobs.set(jobId, saved);
      let buffer = '';
      for await (const chunk of r.body) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data: ') || line.includes('[DONE]')) continue;
          try { const piece = JSON.parse(line.slice(6)).choices?.[0]?.delta?.content || ''; saved.text += piece; res.write(piece); } catch (e) {}
        }
      }
      saved.done = true;
      res.end();
    } catch (e) {
      console.error(e);
      if (res.headersSent) return res.end();
      send(res, 500, { error: 'Не получилось получить ответ.' });
    }
  });
}).listen(process.env.PORT || 3000, () => console.log('Открой http://localhost:' + (process.env.PORT || 3000)));
