# mcpack: синие факелы отключены
execute store result score #r null.tmp run random value 0..15
execute if score #r null.tmp matches 1 run function null_presence:features/place_sign_at
